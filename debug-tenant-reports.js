const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    // Use the tenant ID from previous debug output: 322d5480-35b4-4891-94e3-d423df80c769
    // Or fetch the first user and get their tenant ID to be sure
    const user = await prisma.user.findFirst({
        include: { tenant: true }
    });

    if (!user) {
        console.log("No user found!");
        return;
    }

    const tenantId = user.tenantId;
    console.log(`Checking data for Tenant: ${tenantId} (${user.email})`);

    const reports = await prisma.serviceReport.findMany({
        where: { tenantId: tenantId },
        orderBy: { date: 'desc' },
        take: 10
    });

    console.log(`Found ${reports.length} service reports.`);
    if (reports.length > 0) {
        console.log("Latest Report:", JSON.stringify(reports[0], null, 2));
        console.log("First of Jan 2026:", JSON.stringify(reports.find(r => r.date.toISOString().startsWith('2026-01')), null, 2));
    } else {
        console.log("WARNING: No reports found for this tenant. Checking all reports...");
        const allReports = await prisma.serviceReport.findMany({ take: 5 });
        console.log("All Reports Sample:", JSON.stringify(allReports, null, 2));
    }
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
