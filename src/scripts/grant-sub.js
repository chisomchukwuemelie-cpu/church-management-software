const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    console.log("Starting Subscription Grant for dcnikelakeroad@gmail.com...");

    // 1. Find or create the PRO Plan
    let plan = await prisma.plan.findFirst({ where: { name: "PRO" } });
    if (!plan) {
        plan = await prisma.plan.create({
            data: {
                name: "PRO",
                price: 99,
                interval: "MONTHLY",
                features: JSON.stringify(["UNLIMITED_MEMBERS", "ADVANCED_ANALYTICS", "SMS_TERMII", "CUSTOM_DOMAIN"])
            }
        });
        console.log("Created PRO Plan.");
    }

    // 2. Find the User by Email to get their Tenant
    const user = await prisma.user.findFirst({
        where: { email: "dcnikelakeroad@gmail.com" },
        include: { tenant: true }
    });

    if (!user || !user.tenant) {
        console.error("❌ ERROR: User with email 'dcnikelakeroad@gmail.com' or their associated Church (Tenant) was not found in the database. Please ensure they have registered an account first.");
        return;
    }

    const tenant = user.tenant;

    // 3. Calculate 1 Year from Today
    const today = new Date();
    const oneYearFromNow = new Date(today);
    oneYearFromNow.setFullYear(today.getFullYear() + 1);

    // 4. Update or Create Subscription
    const subscription = await prisma.subscription.upsert({
        where: { tenantId: tenant.id },
        update: {
            planId: plan.id,
            status: "ACTIVE",
            startDate: today,
            endDate: oneYearFromNow,
            trialEndsAt: oneYearFromNow
        },
        create: {
            tenantId: tenant.id,
            planId: plan.id,
            status: "ACTIVE",
            startDate: today,
            endDate: oneYearFromNow,
            trialEndsAt: oneYearFromNow
        }
    });

    console.log(`✅ SUCCESS: Granted 1-Year Free Subscription to ${tenant.name} (dcnikelakeroad). Expires: ${oneYearFromNow.toDateString()}`);
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
