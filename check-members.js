const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    console.log("Checking Member Codes...");
    const members = await prisma.member.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        select: { id: true, firstName: true, lastName: true, memberCode: true }
    });
    console.log("Recent Members:", JSON.stringify(members, null, 2));

    const total = await prisma.member.count();
    const withCode = await prisma.member.count({ where: { memberCode: { not: null } } });
    
    console.log(`Total Members: ${total}`);
    console.log(`Members with Code: ${withCode}`);
}

main()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
