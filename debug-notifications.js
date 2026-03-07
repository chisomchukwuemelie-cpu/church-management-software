const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function debugNotifications() {
    console.log("--- Debugging Notifications Data ---");

    try {
        // 1. Check Birthdays
        const today = new Date();
        const currentMonth = today.getMonth(); // 0-indexed (0 = Jan, 1 = Feb)
        console.log(`Checking birthdays for Month Index: ${currentMonth} (${today.toLocaleString('default', { month: 'long' })})`);

        const members = await prisma.member.findMany({
            where: { dob: { not: null } },
            select: { id: true, firstName: true, lastName: true, dob: true }
        });

        const birthdays = members.filter(m => {
            const dob = new Date(m.dob);
            return dob.getMonth() === currentMonth;
        });

        console.log(`Found ${birthdays.length} birthdays this month.`);
        birthdays.forEach(m => console.log(`- ${m.firstName} ${m.lastName} (${m.dob.toISOString().split('T')[0]})`));

        // 2. Check Tasks
        console.log("\n--- Checking Pending Tasks ---");
        const tasks = await prisma.task.findMany({
            where: { status: "PENDING" },
            take: 5
        });

        console.log(`Found ${tasks.length} pending tasks (showing top 5):`);
        tasks.forEach(t => console.log(`- [${t.priority}] ${t.title} (Due: ${t.dueDate ? t.dueDate.toISOString() : 'No Date'})`));

    } catch (e) {
        console.error("Error:", e);
    } finally {
        await prisma.$disconnect();
    }
}

debugNotifications();
