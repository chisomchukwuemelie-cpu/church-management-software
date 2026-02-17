
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    const email = 'dcnikelakeroad@gmail.com';
    console.log(`Checking for user: ${email}...`);

    const user = await prisma.user.findUnique({
        where: { email },
        include: { tenant: true }
    });

    if (user) {
        console.log('✅ User FOUND:');
        console.log(`- ID: ${user.id}`);
        console.log(`- Name: ${user.name}`);
        console.log(`- Role: ${user.role}`);
        console.log(`- TenantID: ${user.tenantId}`);
        console.log(`- PasswordHash Length: ${user.passwordHash ? user.passwordHash.length : 'MISSING'}`);
        if (user.tenant) {
            console.log(`- Tenant Name: ${user.tenant.name}`);
        } else {
            console.log(`- Tenant: NOT LINKED (This might be the issue!)`);
        }
    } else {
        console.log('❌ User NOT FOUND in database.');
    }

    const allUsers = await prisma.user.findMany();
    console.log(`\nTotal Users in DB: ${allUsers.length}`);
    allUsers.forEach(u => console.log(`- ${u.email} (${u.role})`));
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
