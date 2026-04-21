import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const plans = [
    {
        name: 'Starter Trial',
        slug: 'TRIAL',
        description: 'Everything you need to get started — free for 30 days.',
        price: 0,
        billingCycle: 'TRIAL',
        durationDays: 30,
        memberLimit: 200,
        smsUnits: 100,
        features: JSON.stringify([
            'Up to 200 Members',
            'Sunday Reports & Attendance',
            'Finance Tracking',
            'SMS Communications (100 units)',
            'People Directory',
            'All Core Features Unlocked'
        ]),
        isActive: true,
        isFeatured: false,
    },
    {
        name: 'Monthly',
        slug: 'MONTHLY',
        description: 'Full access, billed every month. No long-term commitment.',
        price: 15000,
        billingCycle: 'MONTHLY',
        durationDays: 30,
        memberLimit: 500,
        smsUnits: 500,   // 500 units credited each month on payment
        features: JSON.stringify([
            'Up to 500 Members',
            'All Reporting & Analytics',
            '500 SMS Units / Month (auto-credited on payment)',
            'Finance Intelligence',
            'Training & Foundation School',
            'Asset Register',
            'AI Ministry Assistant',
            'Up to 5 Admin Users'
        ]),
        isActive: true,
        isFeatured: false,
    },
    {
        name: 'Annual',
        slug: 'ANNUAL',
        description: 'Best value — 2 months free. Ideal for growing churches.',
        price: 150000,
        billingCycle: 'ANNUAL',
        durationDays: 365,
        memberLimit: 999999,
        smsUnits: 5000,  // 5,000 units/year — ~416 credited each month automatically
        features: JSON.stringify([
            'Unlimited Members',
            'All Monthly Features',
            '5,000 SMS Units / Year (≈416/month, auto-credited monthly)',
            'Hierarchy & Network Tools',
            'Compliance Engine',
            'Remittance Management',
            'Priority Support',
            'Unlimited Admin Users',
            'Dedicated Account Manager'
        ]),
        isActive: true,
        isFeatured: true,
    }
];

async function main() {
    console.log('🌱 Seeding subscription plans...');

    for (const plan of plans) {
        const existing = await prisma.plan.findFirst({
            where: { slug: plan.slug }
        });

        if (existing) {
            console.log(`📋 Plan "${plan.slug}" exists — updating...`);
            await prisma.plan.update({
                where: { id: existing.id },
                data: plan
            });
        } else {
            console.log(`✅ Creating plan "${plan.slug}"...`);
            await prisma.plan.create({ data: plan });
        }
    }

    console.log('🎉 Plans seeded successfully!');
    const allPlans = await prisma.plan.findMany({ orderBy: { price: 'asc' } });
    console.table(allPlans.map(p => ({ name: p.name, slug: p.slug, price: p.price.toString(), members: p.memberLimit, sms: p.smsUnits })));
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
