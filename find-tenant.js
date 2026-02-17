
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    const tenants = await prisma.tenant.findMany();
    console.log("Available Tenants:");
    tenants.forEach(t => {
        console.log(`- Name: ${t.name}, Subdomain: ${t.subdomain}, ID: ${t.id}`);
    });
}

main()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
