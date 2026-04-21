import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    // Get the TRIAL plan (our new canonical free plan)
    const trialPlan = await prisma.plan.findFirst({ where: { slug: 'TRIAL' } });
    if (!trialPlan) throw new Error('TRIAL plan not found!');

    // Find old legacy plans
    const legacyPlans = await prisma.plan.findMany({ where: { slug: '' } });
    console.log(`Found ${legacyPlans.length} legacy plans to clean up`);

    for (const lp of legacyPlans) {
        // Reassign any subscriptions pointing to this plan to TRIAL
        const updated = await prisma.subscription.updateMany({
            where: { planId: lp.id },
            data: { planId: trialPlan.id }
        });
        if (updated.count > 0) {
            console.log(`  ↩️  Moved ${updated.count} subscription(s) from plan "${lp.name}" to TRIAL`);
        }
    }

    // Now delete the old plans
    const deleted = await prisma.plan.deleteMany({ where: { slug: '' } });
    console.log(`🗑️  Deleted ${deleted.count} legacy plans`);

    const remaining = await prisma.plan.findMany({ orderBy: { price: 'asc' } });
    console.table(remaining.map(p => ({ name: p.name, slug: p.slug, price: p.price.toString(), members: p.memberLimit })));
}

main().catch(console.error).finally(() => prisma.$disconnect());
