
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function check() {
    const sixtyDaysAgo = new Date(new Date().setDate(new Date().getDate() - 60));

    // 1. Get all Sunday Services
    const services = await prisma.event.findMany({
        where: { type: 'SUNDAY_SERVICE', date: { gte: sixtyDaysAgo, lte: new Date() } },
        include: {
            _count: {
                select: { attendances: true }
            }
        }
    });

    console.log(`\n--- Sunday Services (Last 60 Days) ---`);
    services.forEach(s => {
        console.log(`ID: ${s.id} | Name: ${s.name} | Date: ${s.date.toISOString().split('T')[0]} | Attendance Logs: ${s._count.attendances}`);
    });

    // 2. Check Service Reports
    const reports = await prisma.serviceReport.findMany({
        where: { date: { gte: sixtyDaysAgo } }
    });
    console.log(`\n--- Service Reports (Bulk Numbers) ---`);
    reports.forEach(r => {
        console.log(`Date: ${r.date.toISOString().split('T')[0]} | Total Attendance: ${r.totalAttendance}`);
    });

    process.exit(0);
}

check();
