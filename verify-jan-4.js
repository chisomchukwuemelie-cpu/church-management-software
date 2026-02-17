
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    const report = await prisma.serviceReport.findFirst({
        where: { date: new Date('2026-01-04T00:00:00Z') }
    });
    console.log("Current Report:", report);
}

main()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
