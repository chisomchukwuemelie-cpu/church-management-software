const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const attendanceData = require('./january_attendance');

async function main() {
    console.log("Analyzing Attendance Consistency...");

    // 1. Fetch Existing Members (to exclude)
    const existingMembers = await prisma.member.findMany();
    // Normalize existing members: trim, lower case
    const existingNames = new Set();
    existingMembers.forEach(m => {
        const full1 = `${m.firstName} ${m.lastName}`.toLowerCase().trim();
        const full2 = `${m.lastName} ${m.firstName}`.toLowerCase().trim();
        existingNames.add(full1);
        existingNames.add(full2);
    });

    console.log(`Loaded ${existingMembers.length} existing members from DB.`);

    // 2. Aggregate Attendance
    const attendanceMap = new Map(); // Name -> { name, count, dates: [] }

    function processList(dateKey, list) {
        if (!list) return;

        // Normalize date label
        const dateLabel = dateKey
            .replace('jan', 'Jan ')
            .replace('_missing_page', ' (Missing Page)')
            .toUpperCase();

        list.forEach(rawName => {
            if (!rawName) return;
            const name = rawName.trim();
            const key = name.toLowerCase();

            if (!attendanceMap.has(key)) {
                // Keep original casing of first occurrence
                attendanceMap.set(key, { name: name, count: 0, dates: [] });
            }

            const entry = attendanceMap.get(key);
            entry.count++;
            entry.dates.push(dateLabel);
        });
    }

    Object.entries(attendanceData).forEach(([dateKey, list]) => {
        processList(dateKey, list);
    });

    // 3. Filter & Sort
    const consistentAttendees = Array.from(attendanceMap.values())
        .filter(entry => {
            const isMember = existingNames.has(entry.name.toLowerCase());
            // Filter: Not a member AND appeared at least 2 times
            return !isMember && entry.count >= 2;
        })
        .sort((a, b) => b.count - a.count); // Sort by frequency desc

    // 4. Output Results
    console.log(`\nFound ${consistentAttendees.length} potential new members (Attendance >= 2):`);
    console.log("=================================================");

    consistentAttendees.forEach((p, index) => {
        console.log(`${index + 1}. ${p.name} (Count: ${p.count})`);
        console.log(`   Dates: ${p.dates.join(', ')}`);
    });

    console.log("\n-------------------------------------------------");
    console.log("Note: This list excludes names that matched existing records in the database.");
}

main()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
