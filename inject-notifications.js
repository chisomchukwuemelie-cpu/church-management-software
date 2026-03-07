const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function injectTestData() {
    console.log("--- Injecting Test Data ---");

    try {
        const tenantId = '322d5480-35b4-4891-94e3-d423df80c769'; // Hardcoded tenant for testing

        // 1. Create a member with a birthday TODAY
        const today = new Date();
        const birthday = new Date('1990-01-01');
        birthday.setMonth(today.getMonth());
        birthday.setDate(today.getDate());

        const member = await prisma.member.create({
            data: {
                firstName: "Test",
                lastName: "Birthday",
                email: `birthday.test.${Date.now()}@example.com`,
                phone: "0000000000",
                address: "Test Address",
                status: "MEMBER",
                dob: birthday,
                joinedAt: new Date(),
                tenantId
            }
        });
        console.log(`Created Birthday Member: ${member.firstName} ${member.lastName} (${member.dob.toISOString()})`);

        // 2. Create a pending High Priority Task
        const task = await prisma.task.create({
            data: {
                title: "Test Task - High Priority",
                description: "This is a test task to verify notifications.",
                priority: "HIGH",
                type: "GENERAL",
                status: "PENDING",
                dueDate: new Date(Date.now() + 86400000) // Tomorrow
            }
        });
        console.log(`Created Task: ${task.title} (ID: ${task.id})`);

    } catch (e) {
        console.error("Error:", e);
    } finally {
        await prisma.$disconnect();
    }
}

injectTestData();
