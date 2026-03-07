"use server";

import { prisma } from "@/lib/prisma";
import { startOfWeek, endOfWeek, startOfMonth, endOfMonth, startOfQuarter, endOfQuarter, startOfYear, endOfYear, subMonths, format, subWeeks } from "date-fns";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";

export type FinancePeriod = "WEEKLY" | "MONTHLY" | "QUARTERLY" | "YEARLY";

// 1. ANALYTICS ENGINE
export async function getFinancialSummary(period: FinancePeriod = "MONTHLY") {
    const session = await auth();
    if (!session) throw new Error("Unauthorized");

    const now = new Date();
    let startDate: Date;
    let endDate: Date = now;
    let dateFormat: string;

    // Define range based on period
    switch (period) {
        case "WEEKLY":
            startDate = startOfWeek(now);
            endDate = endOfWeek(now);
            dateFormat = "EEE";
            break;
        case "QUARTERLY":
            startDate = startOfQuarter(now);
            endDate = endOfQuarter(now);
            dateFormat = "MMM";
            break;
        case "YEARLY":
            startDate = startOfYear(now);
            endDate = endOfYear(now);
            dateFormat = "MMM";
            break;
        case "MONTHLY":
        default:
            startDate = startOfMonth(now);
            endDate = endOfMonth(now);
            dateFormat = "MMM d";
            break;
    }

    // Fetch transactions
    const transactions = await prisma.transaction.findMany({
        where: {
            date: {
                gte: startDate,
                lte: endDate
            },
            status: { not: "VOID" },
            tenantId: session.user.tenantId
        },
        orderBy: { date: "desc" }
    });

    // Aggregations
    let totalIncome = 0;
    let totalExpense = 0;
    const breakdown: Record<string, number> = {};

    transactions.forEach(t => {
        if (t.category === "INCOME") {
            totalIncome += t.amount;
        } else {
            totalExpense += t.amount;
        }

        // Breakdown by type
        const type = t.type;
        breakdown[type] = (breakdown[type] || 0) + t.amount;
    });

    // 4. Fetch Previous Period Data for Trends
    let prevStartDate: Date;
    let prevEndDate: Date;

    switch (period) {
        case "WEEKLY":
            prevStartDate = subWeeks(startDate, 1);
            prevEndDate = subWeeks(endDate, 1);
            break;
        case "QUARTERLY":
            prevStartDate = subMonths(startDate, 3);
            prevEndDate = subMonths(endDate, 3);
            break;
        case "YEARLY":
            prevStartDate = subMonths(startDate, 12);
            prevEndDate = subMonths(endDate, 12);
            break;
        case "MONTHLY":
        default:
            prevStartDate = subMonths(startDate, 1);
            prevEndDate = subMonths(endDate, 1);
            break;
    }

    const prevTransactions = await prisma.transaction.findMany({
        where: {
            date: {
                gte: prevStartDate,
                lte: prevEndDate
            },
            status: { not: "VOID" },
            tenantId: session.user.tenantId
        }
    });

    let prevIncome = 0;
    let prevExpense = 0;
    prevTransactions.forEach(t => {
        if (t.category === "INCOME") prevIncome += t.amount;
        else prevExpense += t.amount;
    });

    const incomeGrowth = prevIncome === 0 ? 100 : ((totalIncome - prevIncome) / prevIncome) * 100;
    const expenseGrowth = prevExpense === 0 ? 100 : ((totalExpense - prevExpense) / prevExpense) * 100;

    return {
        period,
        totalIncome,
        totalExpense,
        netCashFlow: totalIncome - totalExpense,
        incomeGrowth,
        expenseGrowth,
        breakdown,
        recentTransactions: transactions.slice(0, 10), // Limit for UI
        transactionCount: transactions.length
    };
}

// 2. GROWTH CHART DATA
export async function getFinanceTrends(range: "6_MONTHS" | "1_YEAR" = "6_MONTHS") {
    const session = await auth();
    if (!session) throw new Error("Unauthorized");

    const now = new Date();
    const startDate = range === "6_MONTHS" ? subMonths(now, 6) : subMonths(now, 12);

    const transactions = await prisma.transaction.findMany({
        where: {
            date: { gte: startDate },
            status: { not: "VOID" },
            tenantId: session.user.tenantId
        },
        select: { date: true, amount: true, category: true }
    });

    // Group by month
    const grouped = new Map<string, { income: number; expense: number }>();

    transactions.forEach(t => {
        const key = format(t.date, "MMM yyyy");
        const current = grouped.get(key) || { income: 0, expense: 0 };

        if (t.category === "INCOME") current.income += t.amount;
        else current.expense += t.amount;

        grouped.set(key, current);
    });

    return Array.from(grouped.entries()).map(([month, data]) => ({
        month,
        ...data
    })).reverse();
}

// 3. TRANSACTION ACTIONS
export async function createTransaction(data: {
    amount: number;
    type: string;
    category: string; // INCOME, EXPENSE
    description?: string;
    paymentMethod?: string;
    date?: Date;
}) {
    const session = await auth();
    if (!session || !session.user) {
        return { success: false, error: "Unauthorized" };
    }
    // Allow anonymous giving? Maybe, but for "Member Hub" we expect auth.

    let memberId = undefined;
    if (session?.user?.email) {
        const member = await prisma.member.findFirst({
            where: {
                email: session.user.email,
                tenantId: session.user.tenantId
            },
            select: { id: true }
        });
        if (member) memberId = member.id;
    }

    try {
        await prisma.transaction.create({
            data: {
                ...data,
                date: data.date || new Date(),
                status: "COMPLETED",
                memberId, // Link to member if found
                tenantId: session.user.tenantId
            }
        });
        revalidatePath("/app/give");
        return { success: true };
    } catch (e: any) {
        console.error("Create Transaction Error:", e);
        return { success: false, error: e.message || "Failed to record transaction" };
    }
}

export async function voidTransaction(id: string) {
    const session = await auth();
    if (!session) return { success: false, error: "Unauthorized" };

    try {
        await prisma.transaction.update({
            where: {
                id,
                tenantId: session.user.tenantId
            },
            data: { status: "VOID" }
        });
        revalidatePath("/app/give");
        return { success: true };
    } catch (e) {
        return { success: false, error: "Failed to void transaction" };
    }
}

// 4. MEMBER SPECIFIC ACTIONS
export async function getMemberTransactions() {
    const session = await auth();
    if (!session?.user?.email) return [];

    const member = await prisma.member.findFirst({
        where: {
            email: session.user.email,
            tenantId: session.user.tenantId
        },
        select: { id: true }
    });

    if (!member) return [];

    return await prisma.transaction.findMany({
        where: {
            memberId: member.id,
            status: "COMPLETED"
        },
        orderBy: { date: "desc" },
        take: 20
    });
}

export async function getMemberFinancialSummary() {
    const session = await auth();
    if (!session?.user?.email) return { totalGiven: 0, lastGiftDate: null };

    const member = await prisma.member.findFirst({
        where: {
            email: session.user.email,
            tenantId: session.user.tenantId
        },
        select: { id: true }
    });

    if (!member) return { totalGiven: 0, lastGiftDate: null };

    const transactions = await prisma.transaction.findMany({
        where: {
            memberId: member.id,
            category: "INCOME",
            status: "COMPLETED",
            date: {
                gte: startOfYear(new Date())
            }
        }
    });

    const totalGiven = transactions.reduce((sum, t) => sum + t.amount, 0);
    const lastGift = await prisma.transaction.findFirst({
        where: { memberId: member.id, category: "INCOME", status: "COMPLETED" },
        orderBy: { date: "desc" }
    });

    let givingLevel = "Bronze";
    let givingStatus = "Joyful Giver";

    if (totalGiven > 5000) {
        givingLevel = "Diamond";
        givingStatus = "Kingdom Pillar";
    } else if (totalGiven > 1000) {
        givingLevel = "Gold";
        givingStatus = "Kingdom Builder";
    } else if (totalGiven > 500) {
        givingLevel = "Silver";
        givingStatus = "Consistent Giver";
    }

    return {
        totalGiven,
        lastGiftDate: lastGift?.date || null,
        givingLevel,
        givingStatus
    };
}

// 5. ADVANCED ANALYTICS (Phase 12)
export async function getFundBreakdown(period: "MONTHLY" | "YEARLY" = "MONTHLY") {
    const session = await auth();
    if (!session?.user?.tenantId) return [];

    const now = new Date();
    const startDate = period === "MONTHLY" ? startOfMonth(now) : startOfYear(now);

    const transactions = await prisma.transaction.findMany({
        where: {
            tenantId: session.user.tenantId,
            category: "INCOME",
            status: "COMPLETED",
            date: { gte: startDate }
        }
    });

    const breakdown: Record<string, number> = {};
    transactions.forEach(t => {
        const type = t.type || "Other";
        breakdown[type] = (breakdown[type] || 0) + t.amount;
    });

    return Object.entries(breakdown).map(([name, value]) => ({ name, value }));
}

export async function getDonorRetention() {
    const session = await auth();
    if (!session?.user?.tenantId) return { active: 0, lapsed: 0, retentionRate: 0 };

    const tenantId = session.user.tenantId;
    const now = new Date();
    const ninetyDaysAgo = subMonths(now, 3);
    const oneYearAgo = subMonths(now, 12);
    const startOfCurrentYear = startOfYear(now);
    const startOfLastYear = startOfYear(subMonths(now, 12));
    const endOfLastYear = endOfYear(subMonths(now, 12));

    // 1. Active Donors (Gave in last 90 days)
    const activeDonors = await prisma.transaction.groupBy({
        by: ['memberId'],
        where: {
            tenantId,
            category: "INCOME",
            status: "COMPLETED",
            date: { gte: ninetyDaysAgo },
            memberId: { not: null }
        }
    });

    // 2. Lapsed Donors (Gave Last Year but NOT This Year)
    // Get Last Year's Donors
    const lastYearDonors = await prisma.transaction.groupBy({
        by: ['memberId'],
        where: {
            tenantId,
            category: "INCOME",
            status: "COMPLETED",
            date: { gte: startOfLastYear, lte: endOfLastYear },
            memberId: { not: null }
        }
    });

    // Get This Year's Donors
    const thisYearDonors = await prisma.transaction.groupBy({
        by: ['memberId'],
        where: {
            tenantId,
            category: "INCOME",
            status: "COMPLETED",
            date: { gte: startOfCurrentYear },
            memberId: { not: null }
        }
    });

    const lastYearIds = new Set(lastYearDonors.map(d => d.memberId));
    const thisYearIds = new Set(thisYearDonors.map(d => d.memberId));

    // Count Lapsed (In Last Year but NOT This Year)
    let lapsedCount = 0;
    lastYearIds.forEach(id => {
        if (id && !thisYearIds.has(id)) lapsedCount++;
    });

    // Retention Rate (Donors from last year who also gave this year)
    // Formula: (Retained Donors / Total Donors Last Year) * 100
    let retainedCount = 0;
    lastYearIds.forEach(id => {
        if (id && thisYearIds.has(id)) retainedCount++;
    });

    const retentionRate = lastYearIds.size > 0
        ? Math.round((retainedCount / lastYearIds.size) * 100)
        : 0; // Avoid NaN

    return {
        active: activeDonors.length,
        lapsed: lapsedCount,
        retentionRate,
        totalDonorsLastYear: lastYearIds.size
    };
}
// 6. ADVANCED REPORTING & GOALS (Phase 7)
export async function setFinancialGoal(month: string, amount: number) {
    const session = await auth();
    if (!session?.user?.tenantId) return { success: false, error: "Unauthorized" };

    try {
        await prisma.financialGoal.upsert({
            where: {
                tenantId_month: {
                    tenantId: session.user.tenantId,
                    month
                }
            },
            update: { targetIncome: amount },
            create: {
                tenantId: session.user.tenantId,
                month,
                targetIncome: amount
            }
        });
        revalidatePath("/admin/finance");
        return { success: true };
    } catch (e) {
        console.error("Set Goal Error:", e);
        return { success: false, error: "Failed to set goal" };
    }
}

export async function getFinancialGoal(month: string) {
    const session = await auth();
    if (!session?.user?.tenantId) return 0;

    const goal = await prisma.financialGoal.findUnique({
        where: {
            tenantId_month: {
                tenantId: session.user.tenantId,
                month
            }
        }
    });
    return goal?.targetIncome || 0;
}

export async function getAdvancedFinancialReport(month: string) { // Format: "MM-YYYY"
    const session = await auth();
    if (!session?.user?.tenantId) throw new Error("Unauthorized");

    const [m, y] = month.split('-');
    const startDate = new Date(parseInt(y), parseInt(m) - 1, 1);
    const endDate = endOfMonth(startDate);

    // 1. Fetch Transactions
    const transactions = await prisma.transaction.findMany({
        where: {
            tenantId: session.user.tenantId,
            date: { gte: startDate, lte: endDate },
            status: { not: "VOID" }
        }
    });

    // 2. Fetch Goal
    const goal = await prisma.financialGoal.findUnique({
        where: {
            tenantId_month: {
                tenantId: session.user.tenantId,
                month
            }
        }
    });

    // 3. Process Data
    let totalIncome = 0;
    let totalExpense = 0;
    const incomeBreakdown: Record<string, number> = {};
    const expenseBreakdown: Record<string, number> = {};

    transactions.forEach(t => {
        if (t.category === "INCOME") {
            totalIncome += t.amount;
            incomeBreakdown[t.type] = (incomeBreakdown[t.type] || 0) + t.amount;
        } else {
            totalExpense += t.amount;
            expenseBreakdown[t.type] = (expenseBreakdown[t.type] || 0) + t.amount;
        }
    });

    const expectedIncome = goal?.targetIncome || 0;
    const incomeVariance = totalIncome - expectedIncome;
    const netCashFlow = totalIncome - totalExpense;

    return {
        month,
        expectedIncome,
        actualIncome: totalIncome,
        incomeVariance,
        totalExpense,
        netCashFlow,
        incomeBreakdown,
        expenseBreakdown,
        transactionCount: transactions.length
    };
}
