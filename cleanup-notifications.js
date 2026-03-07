const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function cleanupNotifications() {
    console.log("--- Cleaning up Test Notifications ---");

    try {
        // 1. Delete Test Task
        const { count: taskCount } = await prisma.task.deleteMany({
            where: {
                title: "Test Task - High Priority",
                type: "GENERAL"
            }
        });
        console.log(`Deleted ${taskCount} test tasks.`);

        // 2. Delete Test Member
        const { count: memberCount } = await prisma.member.deleteMany({
            where: {
                firstName: "Test",
                lastName: "Birthday",
                email: { contains: "birthday.test" }
            }
        });
        console.log(`Deleted ${memberCount} test members.`);

    } catch (e) {
        console.error("Error cleaning up:", e);
    } finally {
        await prisma.$disconnect();
    }
}

cleanupNotifications();
