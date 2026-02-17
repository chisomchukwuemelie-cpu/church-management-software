const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const attendanceData = require('./january_attendance');

async function main() {
    console.log("Backfilling January Service Reports...");

    const tenant = await prisma.tenant.findFirst({ where: { subdomain: 'dcnlr' } });
    if (!tenant) throw new Error("Tenant not found");

    // Mapping keys to Dates and Types
    const config = {
        jan4_missing_page: { date: '2026-01-04', type: 'SUNDAY_SERVICE' }, // This is partial add-on, we handled it separately but good to know
        jan7: { date: '2026-01-07', type: 'MIDWEEK_SERVICE' },
        jan11: { date: '2026-01-11', type: 'SUNDAY_SERVICE' }, // Note: Empty in file if missing
        jan14: { date: '2026-01-14', type: 'MIDWEEK_SERVICE' },
        jan18: { date: '2026-01-18', type: 'SUNDAY_SERVICE' },
        jan21: { date: '2026-01-21', type: 'MIDWEEK_SERVICE' },
        jan25: { date: '2026-01-25', type: 'SUNDAY_SERVICE' },
        jan28: { date: '2026-01-28', type: 'MIDWEEK_SERVICE' },
    };

    for (const [key, conf] of Object.entries(config)) {
        if (key === 'jan4_missing_page') continue; // Skip, already handled manually

        const list = attendanceData[key];
        const count = list ? list.length : 0;

        if (count === 0) {
            console.log(`Skipping ${key} (No data)`);
            continue;
        }

        const reportDate = new Date(conf.date + 'T00:00:00Z');

        // Check if exists
        const existing = await prisma.serviceReport.findFirst({
            where: {
                tenantId: tenant.id,
                date: reportDate,
                serviceType: conf.type
            }
        });

        if (existing) {
            console.log(`Updating ${conf.date}: ${count}`);
            await prisma.serviceReport.update({
                where: { id: existing.id },
                data: { totalAttendance: count }
            });
        } else {
            console.log(`Creating ${conf.date}: ${count}`);
            await prisma.serviceReport.create({
                data: {
                    tenantId: tenant.id,
                    date: reportDate,
                    serviceType: conf.type,
                    totalAttendance: count,
                    menCount: Math.floor(count / 2),
                    womenCount: Math.ceil(count / 2),
                    childrenCount: 0,
                    notes: `Backfilled from ${key} attendance list.`
                }
            });
        }
    }
}

main()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
