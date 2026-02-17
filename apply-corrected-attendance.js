const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    console.log("Applying Corrected Attendance Data from Images...");

    const tenant = await prisma.tenant.findFirst({ where: { subdomain: 'dcnlr' } });
    if (!tenant) throw new Error("Tenant not found");

    const correctedData = [
        { date: '2026-01-04', type: 'SUNDAY_SERVICE', total: 80, men: 42, women: 38, kids: 0, firstTimers: 2 },
        { date: '2026-01-07', type: 'MIDWEEK_SERVICE', total: 39, men: 20, women: 19, kids: 0, firstTimers: 0 },
        { date: '2026-01-18', type: 'SUNDAY_SERVICE', total: 115, men: 62, women: 51, kids: 2, firstTimers: 3 },
        { date: '2026-01-25', type: 'SUNDAY_SERVICE', total: 160, men: 89, women: 66, kids: 5, firstTimers: 5 },
        { date: '2026-01-28', type: 'MIDWEEK_SERVICE', total: 39, men: 20, women: 19, kids: 0, firstTimers: 0 },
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
            notes: `Official numbers verified from attendance sheets: Total ${d.total} (${d.men}M, ${d.women}W, ${d.kids}K).`
        };

        if (existing) {
            console.log(`Updating ${d.date}: ${d.total}`);
            await prisma.serviceReport.update({
                where: { id: existing.id },
                data: data
            });
        } else {
            console.log(`Creating ${d.date}: ${d.total}`);
            await prisma.serviceReport.create({
                data: {
                    tenantId: tenant.id,
                    date: reportDate,
                    serviceType: d.type,
                    ...data
                }
            });
        }
    }

    console.log("✅ All reports updated with official image-verified data.");
}

main()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
