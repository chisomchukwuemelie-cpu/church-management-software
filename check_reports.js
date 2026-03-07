const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const TENANT_ID = '322d5480-35b4-4891-94e3-d423df80c769';

async function main() {
    const reports = await prisma.serviceReport.findMany({
        where: { tenantId: TENANT_ID },
        orderBy: { date: 'asc' }
    });
    console.log(JSON.stringify(reports, null, 2));
}

main().finally(() => prisma.$disconnect());
