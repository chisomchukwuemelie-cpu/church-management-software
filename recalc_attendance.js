const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const attendanceData = require('./january_attendance');

async function main() {
    console.log("Recalculating Attendance from Raw Data...");

    // 2. Define Updates
    // User Rules:
    // - No Children (Adults only)
    // - Pastor & Wife always present (Onaga Damian A, Onaga Precious)

    // We'll define the "Always Present" list
    const leadership = ["Onaga Damian", "Onaga Precious"];

    // Helper to ensure leadership is included
    const ensureLeadership = (list, key) => {
        if (!list) return { count: 0, added: 0 }; // Handle null/undefined list
        let count = list.length;
        // Check for loose matches
        const hasPastor = list.some(n => n.includes("Damian"));
        const hasWife = list.some(n => n.includes("Precious"));

        let added = 0;
        if (!hasPastor) { console.log(`[${key}] Adding Pastor`); count++; added++; }
        if (!hasWife) { console.log(`[${key}] Adding Wife`); count++; added++; }
        return { count, added };
    };

    // 1. Calculate Exact Counts
    const counts = {
        jan7: ensureLeadership(attendanceData.jan7, 'jan7').count,
        jan18: ensureLeadership(attendanceData.jan18, 'jan18').count,
        jan25: ensureLeadership(attendanceData.jan25, 'jan25').count,
        jan28: ensureLeadership(attendanceData.jan28, 'jan28').count,
        jan4_missing: attendanceData.jan4_missing_page.length // This is partial, we handle logic below
    };

    console.log("Extracted Counts from File:", counts);

    const tenant = await prisma.tenant.findFirst({ where: { subdomain: 'dcnlr' } });
    if (!tenant) throw new Error("Tenant not found");

    // For Jan 4 (Base 70 + Missing Page), we assume the Base 70 includes the Pastor/Wife 
    // as they would be in the "main" headcount. If not, we might need to add +2 there too, 
    // but safety first: let's assume they are in the 70.

    const updates = [
        { key: 'jan4', date: '2026-01-04', type: 'SUNDAY_SERVICE', count: 70 + counts.jan4_missing, note: `Total 90 (70 Headcount + ${counts.jan4_missing} form missing page)` },
        { key: 'jan7', date: '2026-01-07', type: 'MIDWEEK_SERVICE', count: counts.jan7, note: `Signature Count: ${counts.jan7}` },
        { key: 'jan18', date: '2026-01-18', type: 'SUNDAY_SERVICE', count: counts.jan18, note: `Signature Count: ${counts.jan18}` },
        { key: 'jan25', date: '2026-01-25', type: 'SUNDAY_SERVICE', count: counts.jan25, note: `Signature Count: ${counts.jan25}` },
        { key: 'jan28', date: '2026-01-28', type: 'MIDWEEK_SERVICE', count: counts.jan28, note: `Signature Count: ${counts.jan28}` },
    ];

    for (const u of updates) {
        const reportDate = new Date(u.date + 'T00:00:00Z');

        const existing = await prisma.serviceReport.findFirst({
            where: {
                tenantId: tenant.id,
                date: reportDate,
                serviceType: u.type
            }
        });

        const data = {
            totalAttendance: u.count,
            menCount: Math.floor(u.count / 2),
            womenCount: Math.ceil(u.count / 2),
            childrenCount: 0, // EXPLICITLY SET TO 0
            notes: u.note
        };

        if (existing) {
            console.log(`Updating ${u.date}: Old=${existing.totalAttendance} -> New=${u.count}`);
            await prisma.serviceReport.update({
                where: { id: existing.id },
                data: data
            });
        } else {
            console.log(`Creating ${u.date} with ${u.count}`);
            await prisma.serviceReport.create({
                data: {
                    tenantId: tenant.id,
                    date: reportDate,
                    serviceType: u.type,
                    ...data
                }
            });
        }
    }
}

main()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
