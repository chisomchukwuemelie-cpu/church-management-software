const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function debugDashboard() {
    console.log("Debugging Dashboard API Logic...");

    const tenant = await prisma.tenant.findFirst({ where: { subdomain: 'dcnlr' } });
    if (!tenant) {
        console.error("Tenant 'dcnlr' not found");
        return;
    }
    const tenantId = tenant.id;

    const now = new Date();
    const startOfCurrentMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    // Logic from API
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

    if (targetMonthReports.length === 0) {
        console.log("Current month (Feb) is empty, finding latest month...");
        const latestReport = await prisma.serviceReport.findFirst({
            where: { tenantId },
            orderBy: { date: 'desc' }
        });

        if (latestReport) {
            const latestDate = latestReport.date;
            const startOfLatestMonth = new Date(latestDate.getFullYear(), latestDate.getMonth(), 1);
            const endOfLatestMonth = new Date(latestDate.getFullYear(), latestDate.getMonth() + 1, 1);

            console.log(`Querying reports between ${startOfLatestMonth.toISOString()} and ${endOfLatestMonth.toISOString()}`);
            targetMonthReports = await prisma.serviceReport.findMany({
                where: {
                    tenantId,
                    date: { gte: startOfLatestMonth, lt: endOfLatestMonth }
                },
                orderBy: { date: 'asc' }
            });
        }
    }

    console.log(`Reports found: ${targetMonthReports.length}`);
    targetMonthReports.forEach(r => {
        console.log(`- ${r.date.toISOString().split('T')[0]}: ${r.totalAttendance} (${r.serviceType})`);
    });

    const weeklyStats = targetMonthReports.map(r => ({
        date: r.date.toISOString().split('T')[0],
        day: r.date.getDate(),
        type: r.serviceType === 'SUNDAY_SERVICE' ? 'Sun' : 'Wed',
        total: r.totalAttendance
    }));

    console.log("Weekly Stats returned to UI:", JSON.stringify(weeklyStats, null, 2));
}

debugDashboard()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
