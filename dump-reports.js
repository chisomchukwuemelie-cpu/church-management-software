const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    const reports = await prisma.serviceReport.findMany({
        where: {
            date: {
                gte: new Date('2026-01-01T00:00:00Z'),
                lte: new Date('2026-01-31T23:59:59Z')
            }
        },
        orderBy: { date: 'asc' }
    });

    console.log("January 2026 Service Reports:");
    console.table(reports.map(r => ({
        id: r.id,
        date: r.date.toISOString().split('T')[0],
        type: r.serviceType,
        total: r.totalAttendance,
        men: r.menCount,
        women: r.womenCount,
        kids: r.childrenCount,
        notes: r.notes
    })));
}

main()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
