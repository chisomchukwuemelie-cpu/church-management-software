
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    console.log('Seeding default tenant...');

    // 1. Create Default Tenant
    const defaultTenant = await prisma.tenant.upsert({
        where: { subdomain: 'default' },
        update: {},
        create: {
            name: 'Default Church',
            subdomain: 'default',
        },
    });

    const tenantId = defaultTenant.id;
    console.log(`Default Tenant created/found: ${tenantId}`);

    // 2. Link existing records to the default tenant
    const models = [
        'user', 'household', 'member', 'department', 'homeCell', 'event', 'transaction',
        'serviceReport', 'message', 'task', 'settings', 'media', 'resource', 'channel',
        'devotional', 'prayerRequest', 'announcement', 'feedback', 'appointment'
    ];

    for (const model of models) {
        try {
            const count = await prisma[model].updateMany({
                where: { tenantId: null },
                data: { tenantId: tenantId },
            });
            console.log(`Updated ${count.count} records in ${model}`);
        } catch (error) {
            console.error(`Error updating ${model}:`, error.message);
        }
    }

    console.log('Seeding complete!');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
