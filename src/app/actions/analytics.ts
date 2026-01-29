"use server";

import { prisma } from "@/lib/prisma";
import { startOfWeek, endOfWeek, subWeeks, subMonths, startOfMonth, endOfMonth, eachWeekOfInterval, format, startOfYear, endOfYear } from "date-fns";
import { auth } from "@/auth";

// ANALYTICS TYPES
export type RetentionMetric = {
    period: string; // "Jan 1 - Jan 7" or "January"
    visitors: number;
    firstTimers: number;
    newMembers: number;
    retentionRate: number; // percentage
};

export type VisitorStatus = {
    memberId: string;
    name: string;
    firstVisitDate: Date;
    lastVisitDate: Date;
    visitCount: number;
    consecutiveStreaks: number;
    status: "Fresh" | "Returning" | "Regular" | "ReadyForMembership" | "AtRisk" | "DroppingOff";
};

// 1. VISITOR JOURNEY ANALYSIS
export async function analyzeVisitorJourney(): Promise<VisitorStatus[]> {
    const session = await auth();
    if (!session) throw new Error("Unauthorized");

    // focused on people currently marked as VISITORS
    const visitors = await prisma.member.findMany({
        where: { status: "VISITOR" },
        include: {
            attendances: {
                orderBy: { event: { date: "desc" } },
                include: { event: true },
                take: 10 // Analyze last 10 attendances
            }
        }
    });

    const results: VisitorStatus[] = visitors.map(v => {
        const visits = v.attendances;
        if (visits.length === 0) return {
            memberId: v.id,
            name: `${v.firstName} ${v.lastName}`,
            firstVisitDate: v.joinedAt,
            lastVisitDate: v.joinedAt, // Fallback
            visitCount: 0,
            consecutiveStreaks: 0,
            status: "Fresh"
        };

        const lastVisit = visits[0].event.date;
        const firstVisit = visits[visits.length - 1].event.date;
        const visitCount = visits.length;

        let streak = 0;
        // Simple streak calc: check if dates are consecutive weeks (simplified)
        // For now, we'll just trust total count in last 6 weeks as a proxy for engagement

        const daysSinceLastVisit = Math.floor((new Date().getTime() - lastVisit.getTime()) / (1000 * 60 * 60 * 24));

        let status: VisitorStatus["status"] = "Returning";

        if (daysSinceLastVisit > 60) status = "DroppingOff";
        else if (daysSinceLastVisit > 21) status = "AtRisk";
        else if (visitCount >= 4) status = "ReadyForMembership"; // 4 visits threshold
        else if (visitCount >= 2) status = "Regular";
        else if (daysSinceLastVisit < 7 && visitCount === 1) status = "Fresh";

        return {
            memberId: v.id,
            name: `${v.firstName} ${v.lastName}`,
            firstVisitDate: firstVisit,
            lastVisitDate: lastVisit,
            visitCount,
            consecutiveStreaks: streak, // Todo: implement rigorous streak calc
            status
        };
    });

    // Sort by actionable status
    return results.sort((a, b) => {
        const priority = { "ReadyForMembership": 0, "AtRisk": 1, "Fresh": 2, "Regular": 3, "Returning": 4, "DroppingOff": 5 };
        return priority[a.status] - priority[b.status];
    });
}

// 2. PERIODIC ANALYTICS (Weekly, Monthly, Yearly)
export async function getGrowthAnalytics(timeframe: "WEEKLY" | "MONTHLY" | "YEARLY" = "MONTHLY") {
    const session = await auth();
    if (!session) throw new Error("Unauthorized");

    const now = new Date();
    let startDate: Date;
    let formatStr: string;

    if (timeframe === "WEEKLY") {
        startDate = subWeeks(now, 12); // Last 12 weeks
        formatStr = "MMM d";
    } else if (timeframe === "YEARLY") {
        startDate = startOfYear(subWeeks(now, 52 * 5)); // Last 5 years
        formatStr = "yyyy";
    } else {
        startDate = subMonths(now, 12); // Last 12 months
        formatStr = "MMM yyyy";
    }

    // This is a simplified fetch. In real prod, this might be a raw SQL query for performance.
    // We aggregate attendances and member creations.

    // FETCH USERS JOINED
    const joinedMembers = await prisma.member.findMany({
        where: { joinedAt: { gte: startDate } },
        select: { joinedAt: true, status: true }
    });

    // Group by period
    const grouped = new Map<string, { newMembers: number; visitors: number }>();

    joinedMembers.forEach(m => {
        const key = format(m.joinedAt, formatStr);
        const current = grouped.get(key) || { newMembers: 0, visitors: 0 };

        if (m.status === "VISITOR") current.visitors++;
        else current.newMembers++;

        grouped.set(key, current);
    });

    const data = Array.from(grouped.entries()).map(([period, stats]) => ({
        period,
        ...stats,
        total: stats.newMembers + stats.visitors
    })).reverse(); // Reverse if needed based on map iteration order (usually unpredictable)

    // Ensure chronological order
    // (A robust impl would generate all intervals first then fill data)

    return data;
}

// 3. AUTOMATION ACTIONS
export async function promoteVisitor(memberId: string) {
    const session = await auth();
    if (!session) return { success: false, error: "Unauthorized" };

    try {
        await prisma.member.update({
            where: { id: memberId },
            data: { status: "MEMBER" } // Promotes to full member
        });
        return { success: true };
    } catch (e) {
        return { success: false, error: "Failed to promote member" };
    }
}
