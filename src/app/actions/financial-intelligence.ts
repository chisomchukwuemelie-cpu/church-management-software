
"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { startOfYear, endOfYear, subMonths, format, startOfMonth, endOfMonth } from "date-fns";

/**
 * Fetches transaction details for receipt generation
 */
export async function getTransactionForReceipt(transactionId: string) {
    const session = await auth();
    if (!session?.user?.tenantId) return null;

    return await prisma.transaction.findUnique({
        where: {
            id: transactionId,
            tenantId: session.user.tenantId
        },
        include: {
            member: true,
            tenant: true
        }
    });
}

/**
 * Smart Giving Insights for the Financial Dashboard
 */
export async function getSmartGivingInsights() {
    const session = await auth();
    if (!session?.user?.tenantId) return null;

    const tenantId = session.user.tenantId;
    const now = new Date();
    const sixMonthsAgo = subMonths(now, 6);

    // 1. Fetch all income transactions for the last 6 months
    const transactions = await prisma.transaction.findMany({
        where: {
            tenantId,
            category: "INCOME",
            status: "COMPLETED",
            date: { gte: sixMonthsAgo }
        },
        include: {
            member: {
                select: {
                    id: true,
                    firstName: true,
                    lastName: true,
                    avatar: true
                }
            }
        },
        orderBy: { date: "desc" }
    });

    // 2. Calculate Category Split
    const categorySplit: Record<string, number> = {};
    transactions.forEach(t => {
        categorySplit[t.type] = (categorySplit[t.type] || 0) + t.amount;
    });

    // 3. Donor Consistency Tracking
    const donorStats = new Map<string, { name: string; avatar: string; months: Set<string>; total: number }>();

    transactions.forEach(t => {
        if (!t.member) return;
        const memberId = t.member.id;
        const monthKey = format(t.date, "yyyy-MM");

        if (!donorStats.has(memberId)) {
            donorStats.set(memberId, {
                name: `${t.member.firstName} ${t.member.lastName}`,
                avatar: t.member.avatar || "",
                months: new Set(),
                total: 0
            });
        }

        const stats = donorStats.get(memberId)!;
        stats.months.add(monthKey);
        stats.total += t.amount;
    });

    const consistentDonors = Array.from(donorStats.entries())
        .map(([id, stats]) => ({
            id,
            name: stats.name,
            avatar: stats.avatar,
            consistencyScore: Math.round((stats.months.size / 6) * 100), // % of last 6 months given
            totalGiven: stats.total
        }))
        .sort((a, b) => b.consistencyScore - a.consistencyScore)
        .slice(0, 10);

    // 4. Monthly Totals for Trends
    const monthlyTrends = new Map<string, number>();
    for (let i = 0; i < 6; i++) {
        const month = format(subMonths(now, i), "MMM");
        monthlyTrends.set(month, 0);
    }

    transactions.forEach(t => {
        const month = format(t.date, "MMM");
        if (monthlyTrends.has(month)) {
            monthlyTrends.set(month, monthlyTrends.get(month)! + t.amount);
        }
    });

    return {
        categorySplit: Object.entries(categorySplit).map(([name, value]) => ({ name, value })),
        consistentDonors,
        trends: Array.from(monthlyTrends.entries()).map(([month, total]) => ({ month, total })).reverse(),
        totalRaised: transactions.reduce((sum, t) => sum + t.amount, 0),
        donorCount: donorStats.size
    };
}

/**
 * Advanced Financial Analytics V2
 * Includes Predictions, Segmentation, and Fund Health
 */
export async function getAdvancedFinancialAnalytics() {
    const session = await auth();
    if (!session?.user?.tenantId) return null;

    const tenantId = session.user.tenantId;
    const now = new Date();
    const sixMonthsAgo = subMonths(now, 6);
    const lastMonthStart = startOfMonth(subMonths(now, 1));
    const lastMonthEnd = endOfMonth(subMonths(now, 1));

    try {
        const [transactions, members] = await Promise.all([
            prisma.transaction.findMany({
                where: {
                    tenantId,
                    category: "INCOME",
                    status: "COMPLETED",
                    date: { gte: sixMonthsAgo }
                },
                include: { member: true }
            }),
            prisma.member.findMany({
                where: { tenantId },
                select: { id: true, firstName: true, lastName: true, avatar: true, createdAt: true }
            })
        ]);

        // 1. Forecasting Logic (Simple Linear Projection based on 6-mo growth)
        const monthlyTotals: Record<string, number> = {};
        transactions.forEach(t => {
            const m = format(t.date, "yyyy-MM");
            monthlyTotals[m] = (monthlyTotals[m] || 0) + t.amount;
        });

        const sortedMonths = Object.keys(monthlyTotals).sort();
        const values = sortedMonths.map(m => monthlyTotals[m]);

        let predictedNextMonth = 0;
        if (values.length >= 2) {
            const growthRates = [];
            for (let i = 1; i < values.length; i++) {
                growthRates.push(values[i] / (values[i - 1] || 1));
            }
            const avgGrowth = growthRates.reduce((a, b) => a + b, 0) / growthRates.length;
            predictedNextMonth = values[values.length - 1] * avgGrowth;
        } else {
            predictedNextMonth = values[0] || 0;
        }

        // 2. Donor Segmentation
        const donorActivity = new Map<string, { total: number, count: number, lastDate: Date }>();
        transactions.forEach(t => {
            if (!t.memberId) return;
            const existing = donorActivity.get(t.memberId) || { total: 0, count: 0, lastDate: new Date(0) };
            donorActivity.set(t.memberId, {
                total: existing.total + t.amount,
                count: existing.count + 1,
                lastDate: t.date > existing.lastDate ? t.date : existing.lastDate
            });
        });

        const segments = {
            pillars: [] as any[],    // Top 10% by volume
            consistent: [] as any[], // Given in 5+ of last 6 months
            atRisk: [] as any[],     // Previously active, but no gift in 60 days
            new: [] as any[]         // First gift in last 30 days
        };

        const thirtyDaysAgo = subMonths(now, 1);
        const sixtyDaysAgo = subMonths(now, 2);

        members.forEach(m => {
            const activity = donorActivity.get(m.id);
            if (!activity) return;

            const memberInfo = { id: m.id, name: `${m.firstName} ${m.lastName}`, avatar: m.avatar, total: activity.total };

            if (activity.total > 5000) segments.pillars.push(memberInfo); // Arbitrary large donor threshold

            if (activity.lastDate < sixtyDaysAgo) {
                segments.atRisk.push(memberInfo);
            }

            const firstGift = transactions.find(t => t.memberId === m.id);
            if (firstGift && firstGift.date > thirtyDaysAgo) {
                segments.new.push(memberInfo);
            }
        });

        // 3. Fund Health (Fetch real goals from the database)
        const currentMonthKey = format(now, "MM-yyyy");
        const goalRecord = await prisma.financialGoal.findUnique({
            where: {
                tenantId_month: {
                    tenantId,
                    month: currentMonthKey
                }
            }
        });

        const generalGoal = goalRecord?.targetIncome || 250000;

        const funds = [
            {
                name: "General Fund",
                current: transactions.filter(t => t.type === "TITHE" || t.type === "OFFERING").reduce((s, t) => s + t.amount, 0),
                goal: generalGoal,
                color: "indigo"
            },
            {
                name: "Building Project",
                current: transactions.filter(t => t.type === "PROJECT").reduce((s, t) => s + t.amount, 0),
                goal: 100000, // Still hardcoded as no specific field for project goals yet
                color: "emerald"
            },
            {
                name: "Missions",
                current: transactions.filter(t => t.type === "OFFERING" && t.description?.toLowerCase().includes("mission")).reduce((s, t) => s + t.amount, 0),
                goal: 50000,
                color: "rose"
            }
        ];

        return {
            prediction: {
                nextMonth: Math.round(predictedNextMonth),
                confidence: values.length > 3 ? "High" : "Medium",
                trend: predictedNextMonth > (values[values.length - 1] || 0) ? "UP" : "DOWN"
            },
            segments,
            funds,
            monthlyTotals: sortedMonths.map(m => ({ month: format(new Date(m), "MMM"), amount: monthlyTotals[m] }))
        };
    } catch (e) {
        console.error("Advanced Analytics Error:", e);
        return null;
    }
}
