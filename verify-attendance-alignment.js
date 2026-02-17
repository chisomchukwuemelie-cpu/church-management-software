const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    console.log('Verifying Attendance Alignment...');

    // Simulate the date range used in route.ts (Jan 2026)
    const start = new Date('2026-01-01');
    const end = new Date('2026-02-01');

    // Fetch reports as route.ts does (but we filter externally to match logic)
    const reports = await prisma.serviceReport.findMany({
        where: {
            date: { gte: start, lt: end }
        },
        orderBy: { date: 'asc' }
    });

    console.log(`Found ${reports.length} reports in total.`);

    // 1. Weekly Stats (Adults Only)
    const weeklyStats = reports.map(r => ({
        date: r.date.toISOString().split('T')[0],
        type: r.serviceType,
        totalAdults: r.menCount + r.womenCount,
        totalRaw: r.totalAttendance
    }));
    console.table(weeklyStats);

    // 2. Average Attendance (Sunday Adults Only)
    // route.ts: const recentServices = targetMonthReports.filter(r => r.serviceType === 'SUNDAY_SERVICE').slice(-3);
    const sundayReports = reports.filter(r => r.serviceType === 'SUNDAY_SERVICE');

    // Simulating "recentServices" logic (taking last 3 if available, or all)
    // The route.ts logic uses `.slice(-3)` 
    const recentServices = sundayReports.slice(-3);

    const sumAdults = recentServices.reduce((acc, r) => acc + (r.menCount + r.womenCount), 0);
    const count = recentServices.length;
    const avgAdults = count > 0 ? Math.round(sumAdults / count) : 0;

    console.log('--- Verification Results ---');
    console.log(`Sunday Services Found: ${sundayReports.length}`);
    console.log(`Recent Services Used for Avg: ${count}`);
    console.log(`Sum Adults (Recent Sundays): ${sumAdults}`);
    console.log(`Calculated Average (Dashboard Headline): ${avgAdults}`);

    // 3. Growth Trend (Last Sunday - First Sunday of the set)
    const trend = recentServices.length >= 2
        ? ((recentServices[recentServices.length - 1].menCount + recentServices[recentServices.length - 1].womenCount) -
            (recentServices[0].menCount + recentServices[0].womenCount))
        : 0;

    console.log(`Calculated Trend: ${trend}`);
}

main()
    .catch(console.error)
    .finally(async () => await prisma.$disconnect());
