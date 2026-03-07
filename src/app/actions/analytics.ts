"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { startOfWeek, endOfWeek, startOfMonth, endOfMonth, startOfQuarter, endOfQuarter, startOfYear, endOfYear, subMonths, subWeeks, subYears, format } from "date-fns";
import { revalidatePath } from "next/cache";
import { MemberService } from "@/services/MemberService";
import { FinanceService } from "@/services/FinanceService";

type TimeFrame = "week" | "month" | "quarter" | "year";



function getDateRange(timeframe: TimeFrame) {
    const now = new Date();
    switch (timeframe) {
        case "week": return { start: startOfWeek(now), end: endOfWeek(now) };
        case "month": return { start: startOfMonth(now), end: endOfMonth(now) };
        case "quarter": return { start: startOfQuarter(now), end: endOfQuarter(now) };
        case "year": return { start: startOfYear(now), end: endOfYear(now) };
    }
}

export async function getAnalytics(timeframe: TimeFrame) { // Kept for Dashboard
    const session = await auth();
    const tenantId = session?.user?.tenantId;
    if (!tenantId) return null;

    const range = getDateRange(timeframe);

    // 1. MEMBERSHIP GROWTH (Via Service)
    const membershipStats = await MemberService.getMemberStats(tenantId, range.start, range.end);

    // 2. ATTENDANCE TREND (Service Reports)
    const reports = await prisma.serviceReport.findMany({
        where: {
            tenantId,
            date: { gte: range.start, lte: range.end }
        },
        orderBy: { date: 'asc' }
    });

    const totalAttendance = reports.reduce((acc, r) => acc + r.totalAttendance, 0);
    const avgAttendance = reports.length > 0 ? Math.round(totalAttendance / reports.length) : 0;
    const firstTimers = reports.reduce((acc, r) => acc + r.firstTimers, 0);
    const secondTimers = reports.reduce((acc, r) => acc + r.secondTimers, 0);

    // 3. FINANCIAL HEALTH (Via Service)
    const financeSummary = await FinanceService.getFinancialSummary(tenantId, range.start, range.end);

    const projectedIncome = await calculateProjection(timeframe, tenantId);

    // Calculate Trend for Income (e.g., month over month)
    let prevStart, prevEnd;
    if (timeframe === "week") {
        prevStart = subWeeks(range.start, 1);
        prevEnd = subWeeks(range.end, 1);
    } else if (timeframe === "month") {
        prevStart = subMonths(range.start, 1);
        prevEnd = subMonths(range.end, 1);
    } else if (timeframe === "quarter") {
        prevStart = subMonths(range.start, 3);
        prevEnd = subMonths(range.end, 3);
    } else {
        prevStart = subYears(range.start, 1);
        prevEnd = subYears(range.end, 1);
    }

    const prevFinanceSummary = await FinanceService.getFinancialSummary(tenantId, prevStart, prevEnd);
    let incomeTrend = 0;
    if (prevFinanceSummary.income > 0) {
        incomeTrend = ((financeSummary.income - prevFinanceSummary.income) / prevFinanceSummary.income) * 100;
    }

    return {
        membership: membershipStats,
        attendance: {
            total: totalAttendance,
            average: avgAttendance,
            firstTimers,
            secondTimers,
            conversionRate: firstTimers > 0 ? ((secondTimers / firstTimers) * 100).toFixed(1) : "0",
            chartData: reports.map(r => ({
                date: format(r.date, "MMM d"),
                count: r.totalAttendance,
                visitors: r.firstTimers
            }))
        },
        finance: {
            income: financeSummary.income,
            expense: financeSummary.expense,
            netIncome: financeSummary.netIncome,
            projected: projectedIncome,
            incomeTrend // Passed to frontend
        }
    };
}

export async function getCongregationHealth() {
    const session = await auth();
    const tenantId = session?.user?.tenantId;
    if (!tenantId) return { averageScore: 0, trend: "stable" };

    const sixtyDaysAgo = new Date(new Date().setDate(new Date().getDate() - 60));

    // Batch fetch for health calculation
    const allMemberIds = await prisma.member.findMany({
        where: { tenantId, status: { not: "ARCHIVED" } },
        select: { id: true }
    });

    if (allMemberIds.length === 0) return { averageScore: 0, trend: "stable" };

    const { calculateEngagementScore } = await import("@/lib/engagement");
    const recentServicesCount = await prisma.event.count({
        where: { tenantId, type: "SUNDAY_SERVICE", date: { gte: sixtyDaysAgo, lte: new Date() } }
    });

    let totalScore = 0;
    const chunkSize = 100;

    // Process in chunks to save memory
    for (let i = 0; i < allMemberIds.length; i += chunkSize) {
        const chunkIds = allMemberIds.slice(i, i + chunkSize).map(m => m.id);
        const membersChunk = await prisma.member.findMany({
            where: { id: { in: chunkIds } },
            include: {
                attendances: {
                    where: { event: { type: "SUNDAY_SERVICE", date: { gte: sixtyDaysAgo } } },
                    include: { event: true }
                },
                departmentMembers: true,
                homeCell: { select: { id: true, name: true } },
            }
        });

        const chunkScores = await Promise.all(membersChunk.map(m => calculateEngagementScore(m.id, m, recentServicesCount)));
        totalScore += chunkScores.reduce((acc, s) => acc + s.score, 0);
    }

    const averageScore = Math.round(totalScore / allMemberIds.length);

    // Calculate Coverage: (Total Unique Attendances) / (Total Reported Attendance)
    const totalReportedAttendance = await prisma.serviceReport.aggregate({
        where: { tenantId, date: { gte: sixtyDaysAgo } },
        _sum: { totalAttendance: true }
    });

    const totalIdentifiedAttendances = await prisma.attendance.count({
        where: { event: { tenantId, date: { gte: sixtyDaysAgo } } }
    });

    const coverage = totalReportedAttendance._sum.totalAttendance && totalReportedAttendance._sum.totalAttendance > 0
        ? Math.round((totalIdentifiedAttendances / totalReportedAttendance._sum.totalAttendance) * 100)
        : 100;

    return {
        averageScore,
        totalEvaluated: allMemberIds.length,
        coverage: Math.min(100, coverage),
        trend: averageScore > 70 ? "excellent" : averageScore > 50 ? "good" : "vulnerable"
    };
}

export interface MemberEngagementStatus {
    memberId: string;
    name: string;
    status: "Healthy" | "AtRisk" | "DroppingOff" | "Inactive";
    score: number;
    lastVisitDate?: Date;
    breakdown: any;
}

export async function getAtRiskMembers(): Promise<MemberEngagementStatus[]> {
    const session = await auth();
    const tenantId = session?.user?.tenantId;
    if (!tenantId) return [];

    const sixtyDaysAgo = new Date(new Date().setDate(new Date().getDate() - 60));

    // Find members showing signs of risk (only evaluating active ones)
    const allMemberIds = await prisma.member.findMany({
        where: { tenantId, status: { not: "ARCHIVED" } },
        select: { id: true }
    });

    const { calculateEngagementScore } = await import("@/lib/engagement");
    // Count unique Sunday Service dates to get real participation capacity
    const recentServiceDates = await prisma.event.findMany({
        where: { tenantId, type: "SUNDAY_SERVICE", date: { gte: sixtyDaysAgo, lte: new Date() } },
        select: { date: true }
    });
    const recentServicesCount = new Set(recentServiceDates.map(e => e.date.toDateString())).size;

    const atRisk: MemberEngagementStatus[] = [];
    const chunkSize = 100;

    for (let i = 0; i < allMemberIds.length; i += chunkSize) {
        const chunkIds = allMemberIds.slice(i, i + chunkSize).map(m => m.id);
        const membersChunk = await prisma.member.findMany({
            where: { id: { in: chunkIds } },
            include: {
                attendances: {
                    where: { event: { type: "SUNDAY_SERVICE", date: { gte: sixtyDaysAgo } } },
                    include: { event: true },
                    orderBy: { event: { date: 'desc' } }
                },
                departmentMembers: true,
                homeCell: { select: { id: true, name: true } },
            }
        });

        const chunkResults = await Promise.all(membersChunk.map(async (m) => {
            const { score, breakdown } = await calculateEngagementScore(m.id, m, recentServicesCount);

            // Logic: Members are "Healthy" if they attend >= 60% of services 
            // OR if they attend >= 40% and are involved in departments/cells.
            let status: MemberEngagementStatus["status"] = "Healthy";

            const attendanceRate = breakdown.attendance.rate;
            const memberJoinDate = m.joinedAt || m.createdAt;
            const daysSinceJoined = (new Date().getTime() - new Date(memberJoinDate).getTime()) / (1000 * 3600 * 24);

            // Grace period: New members (less than 21 days) are "Healthy" unless they miss everything
            if (daysSinceJoined < 21) {
                status = attendanceRate < 0.1 ? "AtRisk" : "Healthy";
            } else {
                if (attendanceRate < 0.1) status = "Inactive";
                else if (attendanceRate < 0.3) status = "DroppingOff";
                else if (attendanceRate < 0.5 && score < 40) status = "AtRisk";
                else status = "Healthy";
            }

            return {
                memberId: m.id,
                name: `${m.firstName} ${m.lastName}`,
                status,
                score,
                lastVisitDate: m.attendances[0]?.event?.date,
                breakdown
            };
        }));

        atRisk.push(...chunkResults.filter(r => r.status !== "Healthy"));
    }

    return atRisk.sort((a, b) => a.score - b.score);
}

export interface VisitorStatus {
    memberId: string;
    name: string;
    status: "Fresh" | "Returning" | "ReadyForMembership" | "AtRisk";
    visitCount: number;
    lastVisitDate: Date;
    firstVisitDate: Date;
    daysSinceLast: number;
}

export async function analyzeVisitorJourney(): Promise<VisitorStatus[]> {
    const session = await auth();
    const tenantId = session?.user?.tenantId;
    if (!tenantId) return [];

    // Fetch visitors (members with status VISITOR)
    const visitors = await prisma.member.findMany({
        where: {
            tenantId,
            status: "VISITOR"
        },
        include: {
            attendances: {
                include: { event: true },
                orderBy: { event: { date: 'desc' } }
            }
        }
    });

    return visitors.map(v => {
        const visitCount = v.attendances.length;
        const lastVisitDate = v.attendances[0]?.event?.date || v.createdAt;
        const firstVisitDate = v.attendances[v.attendances.length - 1]?.event?.date || v.createdAt;

        let status: VisitorStatus["status"] = "Fresh";
        if (visitCount >= 4) status = "ReadyForMembership";
        else if (visitCount >= 2) status = "Returning";

        // Check for inactivity (At Risk)
        const daysSinceLastVisit = (new Date().getTime() - new Date(lastVisitDate).getTime()) / (1000 * 3600 * 24);
        if (daysSinceLastVisit > 21 && visitCount > 0) status = "AtRisk";

        return {
            memberId: v.id,
            name: `${v.firstName} ${v.lastName}`,
            status,
            visitCount,
            lastVisitDate,
            firstVisitDate,
            daysSinceLast: Math.round(daysSinceLastVisit)
        };
    });
}

export async function getGrowthAnalytics(timeframe: TimeFrame = "month") {
    const session = await auth();
    const tenantId = session?.user?.tenantId;
    if (!tenantId) return [];

    const range = getDateRange(timeframe);

    // Dynamically calculate timeline based on timeframe (e.g., last 4 weeks or last 6 months)
    let timeline: string[] = [];
    if (timeframe === "week") {
        // Daily for the week
        for (let i = 0; i < 7; i++) {
            const d = new Date(range.start);
            d.setDate(d.getDate() + i);
            timeline.push(format(d, 'MMM d'));
        }
    } else if (timeframe === "month") {
        // Last 4 weeks in the month
        for (let i = 0; i < 4; i++) {
            timeline.push(`Week ${i + 1}`);
        }
    } else {
        // Last few months for Quarter/Year
        const months = timeframe === "quarter" ? 3 : 12;
        for (let i = 0; i < months; i++) {
            const d = new Date(range.start);
            d.setMonth(d.getMonth() + i);
            timeline.push(format(d, 'MMM yyyy'));
        }
    }

    // Fetch members and aggregate
    const members = await prisma.member.findMany({
        where: {
            tenantId,
            createdAt: { gte: range.start, lte: range.end }
        },
        select: { status: true, createdAt: true }
    });

    const data = timeline.map(period => {
        let matchedMembers = [];
        if (timeframe === "week") {
            matchedMembers = members.filter(m => format(m.createdAt, 'MMM d') === period);
        } else if (timeframe === "month") {
            // Rough weekly approximation for the month chart
            const weekIndex = parseInt(period.split(' ')[1]) - 1;
            const weekStart = new Date(range.start);
            weekStart.setDate(weekStart.getDate() + (weekIndex * 7));
            const weekEnd = new Date(weekStart);
            weekEnd.setDate(weekEnd.getDate() + 7);
            matchedMembers = members.filter(m => m.createdAt >= weekStart && m.createdAt < weekEnd);
        } else {
            matchedMembers = members.filter(m => format(m.createdAt, 'MMM yyyy') === period);
        }

        return {
            period,
            newMembers: matchedMembers.filter(m => m.status === "MEMBER").length,
            visitors: matchedMembers.filter(m => m.status === "VISITOR").length
        };
    });

    return data;
}

export async function promoteVisitor(visitorId: string) {
    const session = await auth();
    const tenantId = session?.user?.tenantId;
    if (!tenantId) return { success: false, error: "Unauthorized" };

    // Logic to upgrade Member type from VISITOR to MEMBER
    try {
        await prisma.member.update({
            where: {
                id: visitorId,
                tenantId
            },
            data: { status: "MEMBER" }
        });
        revalidatePath("/admin/retention");
        return { success: true };
    } catch {
        return { success: false };
    }
}


async function calculateProjection(timeframe: TimeFrame, tenantId: string): Promise<number> {
    const now = new Date();
    let pastStart;

    if (timeframe === 'week') pastStart = subWeeks(now, 3);
    else if (timeframe === 'month') pastStart = subMonths(now, 3);
    else if (timeframe === 'year') pastStart = subYears(now, 3);
    else pastStart = subMonths(now, 9);

    const pastTransactions = await prisma.transaction.findMany({
        where: {
            tenantId,
            date: { gte: pastStart, lte: now },
            category: "INCOME",
            status: "COMPLETED"
        }
    });

    const totalPast = pastTransactions.reduce((acc, t) => acc + t.amount, 0);
    const avg = totalPast / 3;
    return Math.round(avg * 1.05);
}

function groupTransactionsByType(transactions: any[]) {
    const summary: Record<string, number> = {};
    transactions.forEach(t => {
        summary[t.type] = (summary[t.type] || 0) + t.amount;
    });
    return Object.entries(summary).map(([name, value]) => ({ name, value }));
}
