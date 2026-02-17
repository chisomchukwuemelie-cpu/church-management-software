
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkConflicts() {
    const tenants = await prisma.tenant.findMany();
    const users = await prisma.user.findMany();

    console.log("Existing Tenants:", JSON.stringify(tenants, null, 2));
    console.log("Existing Users:", JSON.stringify(users, null, 2));
}

checkConflicts()
    .catch(e => console.error(e))
    .finally(async () => {
        await prisma.$disconnect();
    });
