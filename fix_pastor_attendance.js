const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    console.log("Fixing Pastor Attendance (At-Risk Status)...");

    const tenant = await prisma.tenant.findFirst({ where: { subdomain: 'dcnlr' } });
    if (!tenant) throw new Error("Tenant not found");

    // 1. Find the Pastors
    // Note: User supplied "Onaga Damian" (likely firstname=Damian, lastname=Onaga or similar)
    // We'll search loosely
    const members = await prisma.member.findMany({
        where: {
            tenantId: tenant.id,
            OR: [
                { lastName: { contains: 'Onaga', mode: 'insensitive' } },
                { firstName: { contains: 'Onaga', mode: 'insensitive' } },
                { firstName: { contains: 'Damian', mode: 'insensitive' } },
                { firstName: { contains: 'Precious', mode: 'insensitive' } }
            ]
        }
    });

    console.log("Found Potentially Relevant Members:", members.map(m => `${m.firstName} ${m.lastName}`));

    const pastor = members.find(m => (m.firstName.includes('Damian') || m.lastName.includes('Damian')));
    const wife = members.find(m => (m.firstName.includes('Precious') || m.lastName.includes('Precious')));

    if (!pastor) console.warn("⚠️ Could not find Pastor Damian specifically.");
    if (!wife) console.warn("⚠️ Could not find Sister Precious specifically.");

    const targets = [pastor, wife].filter(Boolean);

    if (targets.length === 0) {
        console.error("❌ No target members found to update.");
        return;
    }

    // 2. Ensure Events exist for Jan 18 and Jan 25 (Recent Sundays)
    const dates = ['2026-01-18', '2026-01-25'];

    for (const dateStr of dates) {
        const date = new Date(dateStr + 'T09:00:00Z'); // Sunday morning

        let event = await prisma.event.findFirst({
            where: {
                tenantId: tenant.id,
                date: date,
                type: 'SUNDAY_SERVICE'
            }
        });

        if (!event) {
            console.log(`Creating Event for ${dateStr}...`);
            event = await prisma.event.create({
                data: {
                    tenantId: tenant.id,
                    name: 'Sunday Service',
                    type: 'SUNDAY_SERVICE',
                    date: date,
                    status: 'APPROVED'
                }
            });
        }

        // 3. Mark them Present
        for (const member of targets) {
            const exists = await prisma.attendance.findUnique({
                where: {
                    eventId_memberId: {
                        eventId: event.id,
                        memberId: member.id
                    }
                }
            });

            if (!exists) {
                console.log(`Marking ${member.firstName} ${member.lastName} PRESENT for ${dateStr}`);
                await prisma.attendance.create({
                    data: {
                        eventId: event.id,
                        memberId: member.id,
                        status: 'PRESENT'
                    }
                });
            } else {
                console.log(`${member.firstName} ${member.lastName} already marked present for ${dateStr}`);
            }
        }
    }
}

main()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
