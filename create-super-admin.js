
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
    const email = 'owner@lumina.com';
    const password = 'password123';
    const name = 'Platform Creator';

    const hashedPassword = await bcrypt.hash(password, 12);

    const superAdmin = await prisma.user.upsert({
        where: { email },
        update: {},
        create: {
            email,
            name,
            passwordHash: hashedPassword,
            role: 'SUPER_ADMIN',
            tenantId: null // Platform level user
        }
    });

    console.log(`
    ✅ Super Admin Created Successfully!
    -----------------------------------
    Email:    ${email}
    Password: ${password}
    Role:     ${superAdmin.role}
    -----------------------------------
    `);
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
