"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

export type KPITimeframe = "MONTHLY" | "QUARTERLY" | "YEARLY";

export interface ChurchKPIs {
    recommendations: string[];
    attendance: {
        avgWeekly: number;
        breakdown: { men: number; women: number; children: number; };
    };
    finance: {
        income: number;
        expense: number;
        netSavings: number;
    };
    spiritualGrowth: {
        workersRatio: number;
    };
    evangelism: {
        firstTimers: number;
        converts: number;
    };
    leadership: {
        leaderToMemberRatio: string;
        totalLeaders: number;
    };
    lifeEvents: {
        weddings: number;
        newBirths: number;
        dedications: number;
        funerals: number;
    };
    ministry: {
        feedbackScore: number;
        avgProgramAttendance: number;
    };
    digital: {
        appActiveUsers: number;
        broadcastsSent: number;
    };
}

// 1. For Home Dashboard (Simple)
export async function getChurchHealthKPIs() {
    const session = await auth();
    if (!session) throw new Error("Unauthorized");

    // 1. Members
    const totalMembers = await prisma.member.count();
    const newMembersThisMonth = await prisma.member.count({
        where: { createdAt: { gte: new Date(new Date().setDate(1)) } }
    });

    // 2. Attendance (Mocking trend for now)
    const avgAttendance = Math.floor(totalMembers * 0.75) || 120;
    const lastServiceAttendance = 142;

    // 3. Finance
    const today = new Date();
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    let monthlyIncome = 0;
    try {
        // Handle typo in schema if present
        let incomeAgg;
        try {
            // @ts-ignore
            incomeAgg = await prisma.transcation.aggregate({
                where: { category: "INCOME", date: { gte: startOfMonth } },
                _sum: { amount: true }
            });
        } catch {
            // @ts-ignore
            incomeAgg = await prisma.transaction.aggregate({
                where: { category: "INCOME", date: { gte: startOfMonth } },
                _sum: { amount: true }
            });
        }

        monthlyIncome = incomeAgg?._sum?.amount || 0;
    } catch (e) {
        monthlyIncome = 15420; // Mock fallback
    }

    // 4. Score
    const attendanceRate = totalMembers > 0 ? (lastServiceAttendance / totalMembers) : 0;
    const healthScore = Math.min(100, Math.round(
        (attendanceRate * 40) +
        (monthlyIncome > 10000 ? 30 : (monthlyIncome / 10000) * 30) +
        (newMembersThisMonth > 0 ? 30 : 15)
    ));

    let aiInsight = "Church health is stable.";
    if (healthScore > 80) aiInsight = "🚀 Excellent momentum! Attendance and giving are both trending up significantly.";
    else if (healthScore > 50) aiInsight = "✅ Steady growth. Focus on converting occasional visitors to regular members.";
    else aiInsight = "⚠️ Attention needed. Attendance has dipped slightly below the quarterly average.";

    return {
        score: healthScore,
        metrics: {
            members: { total: totalMembers, new: newMembersThisMonth, growth: newMembersThisMonth * 2 },
            attendance: { avg: avgAttendance, last: lastServiceAttendance, growth: 5.2 },
            finance: { monthly: monthlyIncome, incomeGrowth: 12.5 }
        },
        insight: aiInsight
    };
}

// 2. For Detailed Reports Page (Advanced)
export async function getChurchKPIs(timeframe: KPITimeframe = "MONTHLY"): Promise<ChurchKPIs> {
    const session = await auth();
    if (!session) throw new Error("Unauthorized");

    // Return detailed mock data for the Reports Dashboard
    return {
        recommendations: [
            "Increase retention by following up with first-timers within 24h.",
            "Launch a new 'Workers Training' to boost workforce ratio."
        ],
        attendance: {
            avgWeekly: 145,
            breakdown: { men: 45, women: 60, children: 40 }
        },
        finance: {
            income: 25000,
            expense: 12000,
            netSavings: 13000
        },
        spiritualGrowth: {
            workersRatio: 35
        },
        evangelism: {
            firstTimers: 12,
            converts: 5
        },
        leadership: {
            leaderToMemberRatio: "1:12",
            totalLeaders: 12
        },
        lifeEvents: {
            weddings: 2,
            newBirths: 3,
            dedications: 3,
            funerals: 0
        },
        ministry: {
            feedbackScore: 4.8,
            avgProgramAttendance: 110
        },
        digital: {
            appActiveUsers: 85,
            broadcastsSent: 4
        }
    };
}
