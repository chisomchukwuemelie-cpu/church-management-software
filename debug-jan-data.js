const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    const reports = await prisma.serviceReport.findMany({
        where: { date: { gte: new Date('2026-01-01') } },
        orderBy: { date: 'asc' }
    });

    const members = await prisma.member.findMany({
        where: { status: { in: ['MEMBER', 'VISITOR', 'ACTIVE'] } },
        select: { id: true, status: true, joinedAt: true, gender: true }
    });

    console.log("--- Reports ---");
    console.log(JSON.stringify(reports, null, 2));
    console.log("--- Member Stats ---");
    console.log(`Total: ${members.length}`);
    console.log(`Visitors: ${members.filter(m => m.status === 'VISITOR').length}`);
    console.log(`Members: ${members.filter(m => m.status === 'MEMBER' || m.status === 'ACTIVE').length}`);
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
