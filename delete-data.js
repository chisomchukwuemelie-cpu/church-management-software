
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function deleteData() {
    try {
        const reports = await prisma.serviceReport.findMany({
            where: {
                date: {
                    gte: new Date('2026-02-18T00:00:00.000Z'),
                    lt: new Date('2026-02-19T00:00:00.000Z')
                }
            }
        });

        console.log(`Found ${reports.length} reports to delete.`);

        if (reports.length > 0) {
            const { count } = await prisma.serviceReport.deleteMany({
                where: {
                    id: { in: reports.map(r => r.id) }
                }
            });
            console.log(`Deleted ${count} reports.`);
        }

    } catch (error) {
        console.error(error);
    } finally {
        await prisma.$disconnect();
    }
}

deleteData();
