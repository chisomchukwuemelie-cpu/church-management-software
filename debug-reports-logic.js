const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function debugReportsLogic() {
    console.log("Debugging getServiceReports logic...");

    // Mock Inputs
    const serviceType = 'all';
    const period = 'year'; // Mocking default
    const tenantId = '322d5480-35b4-4891-94e3-d423df80c769'; // Hardcoded from previous log

    // Replicate Logic
    const where = {
        tenantId: tenantId
    };

    if (serviceType && serviceType !== 'all') {
        where.serviceType = serviceType;
    }

    if (period !== 'all') {
        const startDate = new Date();
        if (period === 'quarter') {
            startDate.setMonth(startDate.getMonth() - 3);
        } else {
            startDate.setFullYear(startDate.getFullYear() - 1);
        }
        where.date = { gte: startDate };
        console.log(`Date Filter: gte ${startDate.toISOString()}`);
    } else {
        console.log("No Date Filter (All History)");
    }

    try {
        const reports = await prisma.serviceReport.findMany({
            where,
            orderBy: { date: "desc" },
            take: 100
        });

        console.log(`Query Config:`, JSON.stringify(where, null, 2));
        console.log(`Found ${reports.length} reports matching logic.`);

        if (reports.length > 0) {
            console.log("Top 5 Results:");
            reports.slice(0, 5).forEach(r => {
                console.log(`- ID: ${r.id} | Date: ${r.date.toISOString()} | Type: ${r.serviceType}`);
            });
        }

    } catch (e) {
        console.error("Error executing query:", e);
    } finally {
        await prisma.$disconnect();
    }
}

debugReportsLogic();
