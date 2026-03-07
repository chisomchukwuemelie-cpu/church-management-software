
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function listData() {
    try {
        console.log("--- Service Reports (Last 7 Days) ---");
        const reports = await prisma.serviceReport.findMany({
            where: {
                date: {
                    gte: new Date(new Date().setDate(new Date().getDate() - 7))
                }
            },
            orderBy: { date: 'desc' }
        });
        console.log(JSON.stringify(reports, null, 2));

        console.log("\n--- Financial Goals (Last 3 Months) ---");
        const goals = await prisma.financialGoal.findMany({
            orderBy: { updatedAt: 'desc' },
            take: 5
        });
        console.log(JSON.stringify(goals, null, 2));

    } catch (error) {
        console.error(error);
    } finally {
        await prisma.$disconnect();
    }
}

listData();
