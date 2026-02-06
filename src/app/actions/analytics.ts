"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { startOfWeek, endOfWeek, startOfMonth, endOfMonth, startOfQuarter, endOfQuarter, startOfYear, endOfYear, subMonths, subWeeks, subYears, format } from "date-fns";
import { revalidatePath } from "next/cache";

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
    if (!session) throw new Error("Unauthorized");

    const range = getDateRange(timeframe);

    // 1. MEMBERSHIP GROWTH
    const totalMembers = await prisma.member.count({ where: { status: { not: "ARCHIVED" } } });
    const newMembers = await prisma.member.count({
        where: { joinedAt: { gte: range.start, lte: range.end } }
    });

    // 2. ATTENDANCE TREND (Service Reports)
    const reports = await prisma.serviceReport.findMany({
        where: { date: { gte: range.start, lte: range.end } },
        orderBy: { date: 'asc' }
    });

    const totalAttendance = reports.reduce((acc, r) => acc + r.totalAttendance, 0);
    const avgAttendance = reports.length > 0 ? Math.round(totalAttendance / reports.length) : 0;
    const firstTimers = reports.reduce((acc, r) => acc + r.firstTimers, 0);
    const secondTimers = reports.reduce((acc, r) => acc + r.secondTimers, 0);

    // 3. FINANCIAL HEALTH (Income, Expense, Net)
    const transactions = await prisma.transaction.findMany({
        where: {
            date: { gte: range.start, lte: range.end },
            status: "COMPLETED"
        }
    });

    const income = transactions
        .filter(t => t.category === "INCOME")
        .reduce((sum, t) => sum + t.amount, 0);

    const expense = transactions
        .filter(t => t.category === "EXPENSE")
        .reduce((sum, t) => sum + t.amount, 0);

    const netIncome = income - expense; // "Available Income"

    // 4. EXPECTED INCOME (Projection)
    const projectedIncome = await calculateProjection(timeframe);

    return {
        membership: {
            total: totalMembers,
            new: newMembers,
            growthRate: totalMembers > 0 ? ((newMembers / totalMembers) * 100).toFixed(1) : "0"
        },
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
            income,
            expense,
            netIncome,
            projectedIncome,
            breakdown: groupTransactionsByType(transactions)
        }
    };
}

export interface VisitorStatus {
    memberId: string;
    name: string;
    status: "ReadyForMembership" | "AtRisk" | "DroppingOff" | "Fresh" | "Regular" | "Returning";
    visitCount: number;
    lastVisitDate: Date;
    firstVisitDate: Date;
}

export async function analyzeVisitorJourney(): Promise<VisitorStatus[]> {
    // Mock data for Retention Dashboard
    return [
        {
            memberId: "v1",
            name: "Alex Johnson",
            status: "ReadyForMembership",
            visitCount: 5,
            lastVisitDate: new Date(),
            firstVisitDate: subWeeks(new Date(), 5)
        },
        {
            memberId: "v2",
            name: "Sarah Connor",
            status: "AtRisk",
            visitCount: 3,
            lastVisitDate: subWeeks(new Date(), 4),
            firstVisitDate: subMonths(new Date(), 2)
        },
        {
            memberId: "v3",
            name: "Mike Ross",
            status: "Fresh",
            visitCount: 1,
            lastVisitDate: new Date(),
            firstVisitDate: new Date()
        }
    ];
}

export async function getGrowthAnalytics(timeframe: TimeFrame = "month") {
    // Mock Chart Data for Recharts representing Timeline
    return [
        { period: "Week 1", newMembers: 2, visitors: 5 },
        { period: "Week 2", newMembers: 3, visitors: 4 },
        { period: "Week 3", newMembers: 1, visitors: 8 },
        { period: "Week 4", newMembers: 4, visitors: 6 },
    ];
}

export async function promoteVisitor(visitorId: string) {
    // Logic to upgrade Member type from VISITOR to MEMBER
    try {
        await prisma.member.update({
            where: { id: visitorId },
            data: { status: "MEMBER" }
        });
        revalidatePath("/admin/retention");
        return { success: true };
    } catch {
        return { success: false };
    }
}


async function calculateProjection(timeframe: TimeFrame): Promise<number> {
    const now = new Date();
    let pastStart;

    if (timeframe === 'week') pastStart = subWeeks(now, 3);
    else if (timeframe === 'month') pastStart = subMonths(now, 3);
    else if (timeframe === 'year') pastStart = subYears(now, 3);
    else pastStart = subMonths(now, 9);

    const pastTransactions = await prisma.transaction.findMany({
        where: {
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
