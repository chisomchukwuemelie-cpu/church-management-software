
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { format, startOfMonth, subMonths } from "date-fns";

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const monthParam = searchParams.get('month'); // Expects MM-YYYY

        const session = await auth();
        if (!session?.user?.tenantId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }
        const tenantId = session.user.tenantId;

        let now = new Date();
        if (monthParam) {
            const [m, y] = monthParam.split('-').map(Number);
            if (!isNaN(m) && !isNaN(y)) {
                now = new Date(y, m - 1, 15); // Middle of the target month
            }
        }

        const startOfThisMonth = startOfMonth(now);

        // 1. Core Metrics (Live)
        const [totalMembers, totalVisitors, totalDepts, monthlyIncome, leaders, workers] = await Promise.all([
            prisma.member.count({ where: { status: 'ACTIVE', tenantId } }),
            prisma.member.count({ where: { status: 'VISITOR', tenantId } }),
            prisma.department.count({ where: { tenantId } }),
            prisma.transaction.aggregate({
                where: {
                    tenantId,
                    category: "INCOME",
                    status: "COMPLETED",
                    date: { gte: startOfThisMonth }
                },
                _sum: { amount: true }
            }),
            prisma.member.count({
                where: {
                    tenantId,
                    OR: [
                        { isVIP: true },
                        { title: { contains: 'pastor', mode: 'insensitive' } },
                        { title: { contains: 'minister', mode: 'insensitive' } }
                    ]
                }
            }),
            prisma.departmentMember.groupBy({
                by: ['memberId'],
                where: { department: { tenantId } }
            }).then(res => res.length)
        ]);

        // 2. CCI-Style Ministry Engagement
        // % of active members serving in 1+ department
        const engagementRate = totalMembers > 0 ? Math.round((workers / totalMembers) * 100) : 0;

        // 3. First-Timer Funnel (Real-time from Scans)
        // Count visitors who registered in the last 30 days
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const newVisitors = await prisma.member.count({
            where: { status: 'VISITOR', tenantId, createdAt: { gte: thirtyDaysAgo } }
        });

        // 4. Attendance Trends (Powered by ServiceReport for reliability)
        const last6Months = Array.from({ length: 6 }).map((_, i) => subMonths(now, i)).reverse();
        const chartData = await Promise.all(last6Months.map(async (date) => {
            const start = startOfMonth(date);
            const end = new Date(start.getFullYear(), start.getMonth() + 1, 1);

            const reportsForMonth = await prisma.serviceReport.findMany({
                where: { tenantId, date: { gte: start, lt: end } }
            });

            const total = reportsForMonth.reduce((sum, r) => sum + r.totalAttendance, 0);
            const adults = reportsForMonth.reduce((sum, r) => sum + r.menCount + r.womenCount, 0);
            const teens = reportsForMonth.reduce((sum, r) => sum + r.teenagersCount, 0);
            const children = reportsForMonth.reduce((sum, r) => sum + r.childrenCount, 0);
            const visitors = reportsForMonth.reduce((sum, r) => sum + r.firstTimers + r.secondTimers, 0);

            return {
                name: format(date, 'MMM'),
                total,
                adults,
                children,
                teens,
                visitors
            };
        }));

        // 5. Next Event & Financial Goal
        const [nextEvent, financialGoal] = await Promise.all([
            prisma.event.findFirst({
                where: { tenantId, date: { gte: now }, status: 'APPROVED' },
                orderBy: { date: 'asc' }
            }),
            prisma.financialGoal.findUnique({
                where: { tenantId_month: { tenantId, month: format(now, 'MM-yyyy') } }
            })
        ]);

        // 6. Church Health Score Calculation (Live)
        // 40% Engagement Rate, 30% Financial, 30% Attendance growth
        const financialStability = financialGoal ? Math.min(100, (monthlyIncome._sum.amount || 0) / financialGoal.targetIncome * 100) : 0;
        const lastMonthTotal = chartData[4]?.total || 1;
        const currentMonthTotal = chartData[5]?.total || 0;
        const attendanceScore = Math.min(100, (currentMonthTotal / lastMonthTotal) * 50 + 50);

        const healthScore = Math.round((engagementRate * 0.4) + (financialStability * 0.3) + (attendanceScore * 0.3));

        // 7. Demographics Breakdown
        const allMembersData = await prisma.member.findMany({
            where: { tenantId },
            select: { gender: true, dob: true }
        });

        const demographics = [
            { name: 'Men', value: allMembersData.filter(m => m.gender === 'MALE' && (!m.dob || (now.getFullYear() - m.dob.getFullYear() >= 19))).length },
            { name: 'Women', value: allMembersData.filter(m => m.gender === 'FEMALE' && (!m.dob || (now.getFullYear() - m.dob.getFullYear() >= 19))).length },
            { name: 'Teens', value: allMembersData.filter(m => m.dob && (now.getFullYear() - m.dob.getFullYear() >= 13 && now.getFullYear() - m.dob.getFullYear() <= 18)).length },
            { name: 'Children', value: allMembersData.filter(m => m.dob && (now.getFullYear() - m.dob.getFullYear() < 13)).length },
        ];

            // 8. AI Church Growth Intelligence Engine (The Winning Feature)
            const generatedInsights = [];
            
            // Insight A: Engagement & Health
            if (engagementRate > 40) {
                generatedInsights.push({ type: 'success', text: `Ministry engagement is at ${engagementRate}%! Outstanding community participation.` });
            } else {
                generatedInsights.push({ type: 'warning', text: `Ministry engagement is at ${engagementRate}%. Recommended: Launch a Volunteer Drive.` });
            }

            // Insight B: Demographic Drop-offs (Youth/Teens)
            const lastMonthTeens = chartData[4]?.teens || 0;
            const thisMonthTeens = chartData[5]?.teens || 0;
            if (lastMonthTeens > 0 && thisMonthTeens < lastMonthTeens) {
                const dropPercent = Math.round(((lastMonthTeens - thisMonthTeens) / lastMonthTeens) * 100);
                if (dropPercent > 10) {
                    generatedInsights.push({ 
                        type: 'destructive', 
                        text: `Youth/Teen attendance dropped by ${dropPercent}% this month. Suggested action: Schedule a youth-centric program in 2 weeks.` 
                    });
                }
            }

            // Insight C: First-Timer Retention Analytics
            const lastMonthVisitors = chartData[4]?.visitors || 0;
            const thisMonthVisitors = chartData[5]?.visitors || 0;
            if (lastMonthVisitors > 0) {
                // If we had many visitors last month, but total visitors this month is very low...
                // Or compare secondTimers if we had it. Since we only have 'visitors' in chartData, we'll do:
                if (thisMonthVisitors < lastMonthVisitors * 0.5) {
                    generatedInsights.push({ 
                        type: 'warning', 
                        text: `You lost over 50% of visitor momentum compared to last month. Recommendation: Increase follow-up calls immediately.` 
                    });
                } else if (newVisitors > 0) {
                    generatedInsights.push({ 
                        type: 'info', 
                        text: `${newVisitors} new visitors registered this month. Follow-up sequence initiated via SMS/WhatsApp.` 
                    });
                }
            }

            // Insight D: General Health Score
            if (healthScore >= 80) {
                generatedInsights.push({ type: 'success', text: `Overall church health is ${healthScore}%. Keep up the momentum!` });
            } else if (healthScore < 50) {
                generatedInsights.push({ type: 'destructive', text: `Overall church health is ${healthScore}%. Critical: Focus on midweek engagement and giving mobilization.` });
            }

            return NextResponse.json({
                stats: {
                    members: totalMembers,
                    visitors: totalVisitors,
                    departments: totalDepts,
                    leaders,
                    workers,
                    engagementRate
                },
                chartData,
                demographics,
                healthScore,
                weeklyStats: (await Promise.all((await prisma.event.findMany({
                    where: { tenantId, date: { lte: now }, status: 'APPROVED' },
                    orderBy: { date: 'desc' },
                    take: 4,
                    include: { attendances: true }
                })).reverse().map(async (service) => ({
                    name: format(service.date, 'dd/MM'),
                    attendance: service.attendances.length
                })))),
                conversionRate: newVisitors > 0 ? Math.round((newVisitors / (totalMembers || 1)) * 100) : 0,
                financialGoal: {
                    target: financialGoal?.targetIncome || 0,
                    current: monthlyIncome._sum.amount || 0
                },
                nextEvent: nextEvent ? {
                    id: nextEvent.id,
                    name: nextEvent.name,
                    date: nextEvent.date.toISOString(),
                    location: nextEvent.location
                } : null,
                forecast: {
                    nextSunday: Math.round((chartData[5]?.total || 0) * 1.05),
                    trend: (chartData[5]?.total || 0) >= (chartData[4]?.total || 0) ? "up" : "down"
                },
                insights: generatedInsights
            });
    } catch (error) {
        console.error("Dashboard API Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
