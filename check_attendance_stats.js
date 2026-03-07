
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function check() {
    const sixtyDaysAgo = new Date(new Date().setDate(new Date().getDate() - 60));

    // 1. Get all Sunday Services in the last 60 days
    const services = await prisma.event.findMany({
        where: { type: 'SUNDAY_SERVICE', date: { gte: sixtyDaysAgo, lte: new Date() } },
        select: { id: true, name: true, date: true }
    });

    console.log(`Found ${services.length} Sunday Services in the last 60 days:`);
    services.forEach(s => console.log(` - ${s.name} (${s.date.toISOString().split('T')[0]})` / s.id));

    // 2. Sample some members and their attendance
    const members = await prisma.member.findMany({
        take: 10,
        include: {
            attendances: {
                where: { event: { type: 'SUNDAY_SERVICE', date: { gte: sixtyDaysAgo } } }
            }
        }
    });

    console.log('\nTop 10 Members Attendance Stats:');
    members.forEach(m => {
        const attended = new Set(m.attendances.map(a => a.eventId)).size;
        console.log(`${m.firstName} ${m.lastName}: ${attended}/${services.length} services (Joined: ${m.createdAt.toISOString().split('T')[0]})`);
    });

    process.exit(0);
}

check();
