const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkRecentReports() {
    console.log("Checking last 10 ServiceReports...");

    try {
        const reports = await prisma.serviceReport.findMany({
            take: 10,
            orderBy: {
                createdAt: 'desc'
            },
            select: {
                id: true,
                date: true,
                serviceType: true,
                totalAttendance: true,
                createdAt: true,
                tenantId: true
            }
        });

        if (reports.length === 0) {
            console.log("No reports found.");
        } else {
            console.log(`Found ${reports.length} reports:`);
            reports.forEach(r => {
                console.log(`- [${r.createdAt.toISOString()}] ID: ${r.id} | Date: ${r.date.toISOString()} | Type: ${r.serviceType} | Total: ${r.totalAttendance} | Tenant: ${r.tenantId}`);
            });
        }

    } catch (e) {
        console.error("Error querying reports:", e);
    } finally {
        await prisma.$disconnect();
    }
}

checkRecentReports();
