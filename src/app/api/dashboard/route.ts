
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

export const dynamic = 'force-dynamic';

export async function GET() {
    try {
        const session = await auth();
        if (!session?.user?.tenantId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }
        const tenantId = session.user.tenantId;
        console.log("Dashboard API Request for Tenant:", tenantId);

        // 1. Fetch Key Metrics
        const totalMembers = await prisma.member.count({
            where: { status: 'ACTIVE', tenantId }
        });

        // For visitors
        const totalVisitors = await prisma.member.count({
            where: { status: 'VISITOR', tenantId }
        });

        // departments and homecells
        const departments = await prisma.department.count({ where: { tenantId } });
        const homecells = await prisma.homeCell.count({ where: { tenantId } });

        // 2. Fetch Chart Data (Last 6 Months)
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

        const reports = await prisma.serviceReport.findMany({
            where: {
                tenantId,
                date: { gte: sixMonthsAgo },
                serviceType: 'SUNDAY_SERVICE'
            },
            orderBy: { date: 'asc' }
        });

        // Group by Month for the main chart
        const monthlyData = new Map<string, { members: number; visitors: number; count: number }>();

        reports.forEach(r => {
            const month = r.date.toLocaleString('default', { month: 'short' });
            if (!monthlyData.has(month)) {
                monthlyData.set(month, { members: 0, visitors: 0, count: 0 });
            }
            const entry = monthlyData.get(month)!;
            entry.members += (r.menCount + r.womenCount); // Adults only
            entry.visitors += r.firstTimers;
            entry.count++;
        });

        const chartData = Array.from(monthlyData.entries()).map(([name, data]) => ({
            name,
            members: Math.round(data.members / data.count), // Average per month
            visitors: Math.round(data.visitors / data.count)
        }));

        // 3. Fetch Weekly Breakdown (Smart Month Selection)
        const now = new Date();
        const startOfCurrentMonth = new Date(now.getFullYear(), now.getMonth(), 1);

        let targetMonthReports = await prisma.serviceReport.findMany({
            where: {
                tenantId,
                date: {
                    gte: startOfCurrentMonth,
                    lt: new Date(now.getFullYear(), now.getMonth() + 1, 1)
                }
            },
            orderBy: { date: 'asc' }
        });

        // Fallback: If current month is empty, find the most recent month with data across the last 6 months
        if (targetMonthReports.length === 0) {
            console.log("Current month is empty, looking for most recent month with data...");
            const latestReport = await prisma.serviceReport.findFirst({
                where: { tenantId },
                orderBy: { date: 'desc' }
            });

            if (latestReport) {
                const latestDate = latestReport.date;
                const startOfLatestMonth = new Date(latestDate.getFullYear(), latestDate.getMonth(), 1);
                const endOfLatestMonth = new Date(latestDate.getFullYear(), latestDate.getMonth() + 1, 1);

                targetMonthReports = await prisma.serviceReport.findMany({
                    where: {
                        tenantId,
                        date: { gte: startOfLatestMonth, lt: endOfLatestMonth }
                    },
                    orderBy: { date: 'asc' }
                });
            }
        }

        console.log(`Found ${targetMonthReports.length} reports for target month`);

        const weeklyStats = targetMonthReports.map(r => ({
            date: r.date.toISOString().split('T')[0],
            day: r.date.getDate(),
            type: r.serviceType === 'SUNDAY_SERVICE' ? 'Sun' : 'Wed',
            total: r.menCount + r.womenCount, // Exclude children from chart/stats
            men: r.menCount,
            women: r.womenCount,
            visitors: r.firstTimers
        }));

        // 4. Advanced Analytics
        // Demographics from latest Sunday
        const latestSunday = [...targetMonthReports]
            .reverse()
            .find(r => r.serviceType === 'SUNDAY_SERVICE');

        const demographics = latestSunday ? {
            men: latestSunday.menCount || 0,
            women: latestSunday.womenCount || 0,
            children: latestSunday.childrenCount || 0
        } : {
            men: targetMonthReports.reduce((sum, r) => sum + (r.menCount || 0), 0),
            women: targetMonthReports.reduce((sum, r) => sum + (r.womenCount || 0), 0),
            children: targetMonthReports.reduce((sum, r) => sum + (r.childrenCount || 0), 0)
        };

        // Simple Forecast (Linear Projection based on last 3 SUNDAY services)
        const recentServices = targetMonthReports.filter(r => r.serviceType === 'SUNDAY_SERVICE').slice(-3);

        // Calculate Average based on SUNDAY ADULTS only
        const avgRecent = recentServices.length > 0
            ? Math.round(recentServices.reduce((sum, r) => sum + (r.menCount + r.womenCount), 0) / recentServices.length)
            : 0;

        const trend = recentServices.length >= 2
            ? ((recentServices[recentServices.length - 1].menCount + recentServices[recentServices.length - 1].womenCount) -
                (recentServices[0].menCount + recentServices[0].womenCount))
            : 0;

        const forecast = {
            nextSunday: Math.max(0, Math.round(avgRecent + (trend * 0.5))),
            trend: trend >= 0 ? 'up' : 'down'
        };

        // Insights Generation
        const insights = [];
        if (demographics.men < demographics.women * 0.8) {
            insights.push({
                type: 'warning',
                text: "Men's attendance is significantly lower than women's. Consider a Men's Ministry event."
            });
        }
        if (demographics.men > 0 && demographics.women > 0 && Math.abs(demographics.men - demographics.women) < 5) {
            insights.push({
                type: 'success',
                text: "Great demographic balance! Men and Women attendance is nearly equal."
            });
        }
        if (reports.length > 0) {
            const lastService = reports[reports.length - 1];
            if (lastService.totalAttendance > 100) { // arbitrary threshold for now
                insights.push({ type: 'success', text: "Service attendance crossed the 100 mark! Celebration moment." });
            }
        }
        // Generic strategies if data is low
        if (insights.length < 2) {
            insights.push({ type: 'strategy', text: "Start tracking 'First Timers' to enable Retention analysis." });
            insights.push({ type: 'strategy', text: "Launch a 'Bring a Friend' campaign to boost visitor numbers." });
        }

        // 5. At-Risk Members (Churn Detection)
        // Definition: Active Members who haven't attended in the last 4 weeks (30 days)
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const allActiveMembers = await prisma.member.findMany({
            where: {
                tenantId,
                status: { in: ['MEMBER', 'REGULAR'] },
                isVIP: false, // Exclude leaders/VIPs from risk analysis
                NOT: [
                    { firstName: { contains: 'Pastor', mode: 'insensitive' } },
                    { lastName: { contains: 'Pastor', mode: 'insensitive' } },
                    { firstName: { contains: 'Rev', mode: 'insensitive' } },
                    { lastName: { contains: 'Rev', mode: 'insensitive' } }
                ]
            },
            include: {
                attendances: {
                    where: {
                        event: { date: { gte: thirtyDaysAgo } },
                        status: 'PRESENT'
                    }
                }
            }
        });

        const atRiskMembers = allActiveMembers
            .filter(m => m.attendances.length === 0)
            .map(m => ({
                id: m.id,
                name: `${m.firstName} ${m.lastName}`,
                image: m.avatar,
                lastSeen: "30+ days ago", // simplified for now
                daysAbsent: 30, // threshold
                phone: m.phone,
                email: m.email,
                status: m.status
            }))
            .slice(0, 5); // Limit to top 5 for dashboard card

        // 6. Member Map Data (Real Locations)
        const mapMembers = allActiveMembers.map(m => ({
            id: m.id,
            name: `${m.firstName} ${m.lastName}`,
            status: m.status,
            address: m.address,
            // In a real app, these coords would come from DB. 
            // We return them as null here so the frontend can "approximate" based on address hash until geocoding is active.
            lat: null,
            lng: null
        }));

        // 7. Calculate Real Health Score (0-100)
        // Factors: Retention (40%), Growth (30%), Balance (20%), Visitors (10%)
        const retentionFactor = totalMembers > 0
            ? Math.max(0, 100 - (atRiskMembers.length / totalMembers * 100))
            : 100;

        const growthFactor = avgRecent > 0
            ? Math.min(100, Math.max(0, 50 + (trend / avgRecent * 100)))
            : 50;

        const totalGendered = demographics.men + demographics.women;
        const balanceFactor = totalGendered > 0
            ? (1 - Math.abs(demographics.men - demographics.women) / totalGendered) * 100
            : 100;

        const visitorFactor = (totalMembers + totalVisitors) > 0
            ? (totalVisitors / (totalMembers + totalVisitors)) * 200 // 50% visitors = 100 points
            : 0;

        const healthScore = Math.round(
            (retentionFactor * 0.4) +
            (growthFactor * 0.3) +
            (balanceFactor * 0.2) +
            (Math.min(100, visitorFactor) * 0.1)
        );

        // 8. Generate Robust Insights
        const analyticalInsights = [];

        // Retention Insight
        if (atRiskMembers.length > 0) {
            analyticalInsights.push({
                type: 'warning',
                text: `${atRiskMembers.length} members haven't attended in 30 days. This represents a ${Math.round(atRiskMembers.length / (totalMembers || 1) * 100)}% churn risk.`
            });
        } else {
            analyticalInsights.push({
                type: 'success',
                text: "Exceptional retention! All tracked members have been active in the last 30 days."
            });
        }

        // Attendance Insight
        analyticalInsights.push({
            type: trend >= 0 ? 'success' : 'warning',
            text: trend >= 0
                ? `Attendance is growing. You saw a ${Math.round(trend / (avgRecent || 1) * 100)}% increase compared to your recent average.`
                : `Attendance suggests a plateau. Current numbers are ${Math.abs(trend)} below your monthly average.`
        });

        // Demographic Insight
        if (balanceFactor < 70) {
            analyticalInsights.push({
                type: 'strategy',
                text: demographics.men < demographics.women
                    ? "Targeted outreach to men could improve demographic balance by 15-20%."
                    : "Growth among families and children is currently lagging behind individual adult attendance."
            });
        }

        // Final response
        return NextResponse.json({
            stats: {
                members: totalMembers,
                visitors: totalVisitors,
                departments,
                homecells
            },
            weeklyStats,
            chartData: chartData.length > 0 ? chartData : [{ name: now.toLocaleString('default', { month: 'short' }), members: 0, visitors: 0 }],
            demographics,
            forecast: {
                nextSunday: Math.max(0, Math.round(avgRecent + (trend * 0.5))),
                trend: trend >= 0 ? 'up' : 'down'
            },
            insights: analyticalInsights,
            atRiskMembers,
            mapMembers,
            healthScore,
            user: {
                email: session.user.email,
                tenantName: (await prisma.tenant.findUnique({ where: { id: tenantId } }))?.name
            }
        });
    } catch (error) {
        console.error("Dashboard API Error:", error);
        return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 });
    }
}
