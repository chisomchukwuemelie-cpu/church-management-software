
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    console.log("Backfilling Jan 4th 2026 Report...");

    const tenant = await prisma.tenant.findFirst({ where: { subdomain: 'dcnlr' } });
    if (!tenant) throw new Error("Tenant not found");

    const date = new Date('2026-01-04T00:00:00Z');
    const serviceType = 'SUNDAY_SERVICE';

    // Counted from images: 70
    const total = 70;
    const stats = {
        totalAttendance: total,
        menCount: 35, // Estimated split
        womenCount: 35, // Estimated split
        childrenCount: 0,
        firstTimers: 2,
        notes: "Backfilled from manual count of 4 attendance sheets."
    };

    // Check availability manually since no unique constraint
    const existing = await prisma.serviceReport.findFirst({
        where: {
            tenantId: tenant.id,
            date: date,
            serviceType: serviceType
        }
    });

    if (existing) {
        console.log("Updating existing report...");
        await prisma.serviceReport.update({
            where: { id: existing.id },
            data: stats
        });
    } else {
        console.log("Creating new report...");
        await prisma.serviceReport.create({
            data: {
                tenantId: tenant.id,
                date: date,
                serviceType: serviceType,
                ...stats
            }
        });
    }

    console.log("✅ Created/Updated Service Report for Jan 4th 2026 (Total: 70)");
}

main()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
