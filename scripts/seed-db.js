
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    console.log("🌱 Seeding Database...");

    // 1. Seed Plans
    const plans = [
        { id: 'plan-free-id', name: 'FREE', price: 0, interval: 'MONTHLY', features: JSON.stringify({ members: 100, events: 10, smsLimit: 50 }) },
        { id: 'plan-pro-id', name: 'PRO', price: 29.99, interval: 'MONTHLY', features: JSON.stringify({ members: 1000, events: 100, smsLimit: 1000 }) },
        { id: 'plan-premium-id', name: 'PREMIUM', price: 99.99, interval: 'MONTHLY', features: JSON.stringify({ members: "unlimited", events: "unlimited", smsLimit: 10000 }) }
    ];

    for (const plan of plans) {
        await prisma.plan.upsert({
            where: { name: plan.name },
            update: plan,
            create: plan
        });
    }
    console.log("✅ Plans seeded");

    // 2. Seed Admin User
    const email = 'admin@lumina.org';
    const password = 'admin123';
    const hashedPassword = await bcrypt.hash(password, 10);

    const existingUser = await prisma.user.findUnique({ where: { email } });

    if (!existingUser) {
        await prisma.user.create({
            data: {
                name: 'Admin User',
                email,
                passwordHash: hashedPassword,
                role: 'ADMIN',
            },
        });
        console.log('✅ Admin user created');
    } else {
        console.log('ℹ️ Admin user already exists');
    }
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
