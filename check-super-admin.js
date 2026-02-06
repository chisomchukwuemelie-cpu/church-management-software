
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    const superAdmin = await prisma.user.findFirst({
        where: { role: 'SUPER_ADMIN' }
    });
    console.log(superAdmin ? JSON.stringify(superAdmin, null, 2) : "No Super Admin found");
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
