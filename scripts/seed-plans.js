
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const plans = [
    {
        name: 'FREE',
        price: 0,
        interval: 'MONTHLY',
        features: JSON.stringify([
            'Up to 50 Members',
            'Basic Reporting',
            'Community Chat',
            'Event Management',
            '1 Admin User'
        ])
    },
    {
        name: 'BASIC',
        price: 7,
        interval: 'MONTHLY',
        features: JSON.stringify([
            'Up to 500 Members',
            'Advanced Reporting',
            'Financial Tracking',
            'SMS Integration',
            '5 Admin Users'
        ])
    },
    {
        name: 'PREMIUM',
        price: 10,
        interval: 'MONTHLY',
        features: JSON.stringify([
            'Unlimited Members',
            'Custom Domain',
            'Priority Support',
            'AI Assistant',
            'Unlimited Admin Users',
            'Dedicated Account Manager'
        ])
    }
];

async function main() {
    console.log('Seeding subscription plans...');

    for (const plan of plans) {
        const existing = await prisma.plan.findUnique({
            where: { name: plan.name }
        });

        if (existing) {
            console.log(`Plan ${plan.name} already exists. Updating...`);
            await prisma.plan.update({
                where: { name: plan.name },
                data: {
                    price: plan.price,
                    interval: plan.interval,
                    features: plan.features
                }
            });
        } else {
            console.log(`Creating plan ${plan.name}...`);
            await prisma.plan.create({
                data: plan
            });
        }
    }

    console.log('Plans seeded successfully.');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
