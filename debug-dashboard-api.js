const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    // Hardcoded Tenant ID from previous debug for "chiso"
    const tenantId = "322d5480-35b4-4891-94e3-d423df80c769";
    console.log("Testing Dashboard API Logic for Tenant:", tenantId);

    // 1. Fetch Chart Data (Last 6 Months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    console.log("Fetching reports since:", sixMonthsAgo.toISOString());

    const reports = await prisma.serviceReport.findMany({
        where: {
            tenantId,
            date: { gte: sixMonthsAgo },
            serviceType: 'SUNDAY_SERVICE'
        },
        orderBy: { date: 'asc' }
    });

    console.log(`Found ${reports.length} Sunday reports for monthly trends.`);

    // Logic from route.ts
    const monthlyData = new Map();
    reports.forEach(r => {
        const month = r.date.toLocaleString('default', { month: 'short' });
        if (!monthlyData.has(month)) {
            monthlyData.set(month, { members: 0, visitors: 0, count: 0 });
        }
        const entry = monthlyData.get(month);
        entry.members += r.totalAttendance;
        entry.visitors += r.firstTimers;
        entry.count++;
    });

    const chartData = Array.from(monthlyData.entries()).map(([name, data]) => ({
        name,
        members: Math.round(data.members / data.count),
        visitors: Math.round(data.visitors / data.count)
    }));
    console.log("Generated Chart Data (Monthly):", JSON.stringify(chartData, null, 2));

    // 2. Fetch Weekly Breakdown for January
    const startJan = new Date('2026-01-01');
    const endJan = new Date('2026-02-01');
    console.log(`Fetching weekly reports between ${startJan.toISOString()} and ${endJan.toISOString()}`);

    const janReports = await prisma.serviceReport.findMany({
        where: {
            tenantId,
            date: {
                gte: startJan,
                lt: endJan
            }
        },
        orderBy: { date: 'asc' }
    });

    console.log(`Found ${janReports.length} reports for January.`);

    const weeklyStats = janReports.map(r => ({
        date: r.date.toISOString().split('T')[0],
        day: r.date.getDate(),
        type: r.serviceType === 'SUNDAY_SERVICE' ? 'Sun' : 'Wed',
        total: r.totalAttendance,
        men: r.menCount,
        women: r.womenCount
    }));

    console.log("Generated Weekly Stats:", JSON.stringify(weeklyStats, null, 2));
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
