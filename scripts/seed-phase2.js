const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    const tenant = await prisma.tenant.findFirst();
    if (!tenant) {
        console.log("No tenant found. Run main seed first.");
        return;
    }

    console.log(`Seeding Phase 2 data for tenant: ${tenant.name}`);

    // 1. Bible Reading Plans
    const plans = [
        {
            name: "30 Days of Peace",
            description: "Find tranquility and strength in God's promises through these curated scriptures.",
            totalDays: 30,
            passages: JSON.stringify([
                { day: 1, reference: "Psalm 23" },
                { day: 2, reference: "Isaiah 26:3" },
                { day: 3, reference: "John 14:27" },
                { day: 4, reference: "Philippians 4:6-7" },
                { day: 5, reference: "Psalm 46:1-3" },
                // ... truncated for seed, in reality would have 30
            ]),
            tenantId: tenant.id
        },
        {
            name: "New Testament in 90 Days",
            description: "Journey through the life of Jesus and the early church in 3 months.",
            totalDays: 90,
            passages: JSON.stringify([
                { day: 1, reference: "Matthew 1-2" },
                { day: 2, reference: "Matthew 3-4" },
                { day: 3, reference: "Matthew 5-7" },
            ]),
            tenantId: tenant.id
        }
    ];

    for (const plan of plans) {
        await prisma.bibleReadingPlan.upsert({
            where: { id: `seed-plan-${plan.name.replace(/\s/g, '-').toLowerCase()}` }, // Stable ID for upsert simulation
            create: {
                ...plan,
                id: undefined // Let DB generate if creating
            },
            update: plan
        });
    }

    console.log("Seeding complete!");
}

main()
    .catch(e => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
