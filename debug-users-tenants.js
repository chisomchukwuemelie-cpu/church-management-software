const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    console.log("--- Users & Tenants Audit ---");

    const users = await prisma.user.findMany({
        include: { tenant: true }
    });

    for (const user of users) {
        console.log(`User: ${user.email} (Role: ${user.role})`);
        console.log(`  Tenant: ${user.tenant?.name} (${user.tenantId})`);

        const reportCount = await prisma.serviceReport.count({
            where: { tenantId: user.tenantId }
        });
        console.log(`  Service Reports: ${reportCount}`);

        const memberCount = await prisma.member.count({
            where: { tenantId: user.tenantId }
        });
        console.log(`  Members: ${memberCount}`);
        console.log("-".repeat(30));
    }

    // Check for Orphaned Reports
    const allReportsCount = await prisma.serviceReport.count();
    console.log(`Total Service Reports in DB: ${allReportsCount}`);
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
