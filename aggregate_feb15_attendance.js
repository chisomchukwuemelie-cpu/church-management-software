const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const TENANT_ID = '322d5480-35b4-4891-94e3-d423df80c769';
const FEB_15 = new Date('2026-02-15');

async function main() {
    console.log('--- Aggregating Feb 15 Attendance ---');

    // Counts from Sheet 1 (2nd Service): 26M + 46F = 72
    // Counts from Sheet 2 (1st Service): 17M + 25F = 42
    // Total: 43M + 71F = 114

    const aggregated = {
        menCount: 43,
        womenCount: 71,
        totalAttendance: 114,
        notes: 'Aggregated Empower Service (1st & 2nd Service). 1st Service: 42, 2nd Service: 72.'
    };

    const existing = await prisma.serviceReport.findFirst({
        where: {
            date: FEB_15,
            tenantId: TENANT_ID
        }
    });

    if (existing) {
        await prisma.serviceReport.update({
            where: { id: existing.id },
            data: aggregated
        });
        console.log('Successfully updated Feb 15 report with aggregated counts (114).');
    } else {
        await prisma.serviceReport.create({
            data: {
                ...aggregated,
                date: FEB_15,
                serviceType: 'SPECIAL_SERVICE',
                firstTimers: 0,
                childrenCount: 0,
                totalTithe: 0,
                totalOffering: 0,
                totalSeed: 0,
                totalSpecial: 0,
                totalIncome: 0,
                tenantId: TENANT_ID
            }
        });
        console.log('Created new aggregated Feb 15 report (114).');
    }
}

main()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
