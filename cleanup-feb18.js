const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function cleanup() {
    try {
        // Find reports on Feb 18, 2026
        const start = new Date('2026-02-18T00:00:00.000Z');
        const end = new Date('2026-02-18T23:59:59.999Z');

        console.log(`Searching for reports between ${start.toISOString()} and ${end.toISOString()}...`);

        const reports = await prisma.serviceReport.findMany({
            where: {
                date: {
                    gte: start,
                    lte: end
                }
            }
        });

        console.log(`Found ${reports.length} reports.`);

        if (reports.length > 0) {
            const result = await prisma.serviceReport.deleteMany({
                where: {
                    date: {
                        gte: start,
                        lte: end
                    }
                }
            });
            console.log(`Deleted ${result.count} reports.`);
        } else {
            console.log("No reports found to delete.");
        }

    } catch (e) {
        console.error("Error during cleanup:", e);
    } finally {
        await prisma.$disconnect();
    }
}

cleanup();
