const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    console.log("Applying Signature-Backed Attendance Totals...");

    const tenant = await prisma.tenant.findFirst({ where: { subdomain: 'dcnlr' } });
    if (!tenant) throw new Error("Tenant not found");

    const correctedData = [
        { date: '2026-01-04', type: 'SUNDAY_SERVICE', total: 30, men: 15, women: 15, kids: 0, firstTimers: 2 },
        { date: '2026-01-07', type: 'MIDWEEK_SERVICE', total: 15, men: 8, women: 7, kids: 0, firstTimers: 0 },
        { date: '2026-01-18', type: 'SUNDAY_SERVICE', total: 25, men: 12, women: 13, kids: 0, firstTimers: 3 },
        { date: '2026-01-25', type: 'SUNDAY_SERVICE', total: 100, men: 55, women: 40, kids: 5, firstTimers: 5 },
        { date: '2026-01-28', type: 'MIDWEEK_SERVICE', total: 15, men: 8, women: 7, kids: 0, firstTimers: 0 },
    ];

    for (const d of correctedData) {
        const reportDate = new Date(d.date + 'T00:00:00Z');

        const existing = await prisma.serviceReport.findFirst({
            where: {
                tenantId: tenant.id,
                date: reportDate,
                serviceType: d.type
            }
        });

        const data = {
            totalAttendance: d.total,
            menCount: d.men,
            womenCount: d.women,
            childrenCount: d.kids,
            firstTimers: d.firstTimers,
            notes: `Signature-backed numbers: Total ${d.total} (Peak Sunday Jan 25 confirmed).`
        };

        if (existing) {
            console.log(`Updating ${d.date}: ${d.total}`);
            await prisma.serviceReport.update({
                where: { id: existing.id },
                data: data
            });
        }
    }

    console.log("✅ Attendance data updated with signature-proxied totals.");
}

main()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
