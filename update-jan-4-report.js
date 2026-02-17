const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    console.log("Updating Jan 4th Service Report...");

    const date = new Date('2026-01-04T00:00:00Z');

    // Find the report
    const report = await prisma.serviceReport.findFirst({
        where: { date: date }
    });

    if (!report) {
        console.error("❌ Report not found!");
        return;
    }

    console.log(`Current Total: ${report.totalAttendance}`);

    // Update to 90 (70 + 20)
    // We can also update men/women split if we want to be precise, 
    // but for now we'll just add 10 to each or leave as is if only total matters.
    // Let's assume +10 men, +10 women for the split to keep it balanced, 
    // or just update total if that's what's displayed.
    // The user didn't specify gender breakdown for the new sheet, so updating total is safest.

    const updated = await prisma.serviceReport.update({
        where: { id: report.id },
        data: {
            totalAttendance: 90,
            notes: report.notes + " (Updated with +20 from missing page)"
        }
    });

    console.log(`✅ Updated Total: ${updated.totalAttendance}`);
    console.log(`Notes: ${updated.notes}`);
}

main()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
