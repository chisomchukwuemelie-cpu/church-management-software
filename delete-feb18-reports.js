const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function deleteTrialReports() {
    console.log("Deleting trial reports from Feb 18th 2026...");

    try {
        const { count } = await prisma.serviceReport.deleteMany({
            where: {
                date: {
                    gte: new Date('2026-02-18T00:00:00.000Z'),
                    lt: new Date('2026-02-19T00:00:00.000Z')
                }
            }
        });

        console.log(`Deleted ${count} reports.`);

    } catch (e) {
        console.error("Error deleting reports:", e);
    } finally {
        await prisma.$disconnect();
    }
}

deleteTrialReports();
