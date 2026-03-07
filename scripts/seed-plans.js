const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    console.log('Seeding subscription plans...');

    const plans = [
        {
            name: 'FREE',
            price: 0,
            interval: 'MONTHLY',
            features: JSON.stringify([
                'Up to 50 members',
                'Basic Guest Tracking',
                'Single Admin User',
                'Standard Support',
                'Kids Check-in Basic'
            ])
        },
        {
            name: 'PRO',
            price: 7,
            interval: 'MONTHLY',
            features: JSON.stringify([
                '30-Day Free Trial',
                'Unlimited members',
                'Advanced Analytics',
                'SMS Automation (500/mo)',
                'Volunteer Rota Logic',
                'Financial Intelligence'
            ])
        },
        {
            name: 'PREMIUM',
            price: 10,
            interval: 'MONTHLY',
            features: JSON.stringify([
                '30-Day Free Trial',
                'White-label Member Hub',
                'Unlimited SMS',
                'Custom Domain support',
                'API & Webhook Access',
                'Priority 24/7 Support'
            ])
        }
    ];

    for (const plan of plans) {
        await prisma.plan.upsert({
            where: { name: plan.name },
            update: plan,
            create: plan,
        });
        console.log(`Upserted plan: ${plan.name}`);
    }

    console.log('Seed completed successfully.');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
