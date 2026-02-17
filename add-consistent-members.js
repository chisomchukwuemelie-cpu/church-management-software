const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const newMembers = [
    { firstName: 'Ijeoma', lastName: 'Egibe' },
    { firstName: 'Kingsley', lastName: 'Egibe' },
    { firstName: 'Favour', lastName: 'Ukagbu' },
    { firstName: 'Esther', lastName: 'C John' },
    { firstName: 'Onyinye', lastName: 'Igweh' },
    { firstName: 'Esther', lastName: 'Adeibigbe' },
    { firstName: 'Loveth', lastName: 'Eboe' },
    { firstName: 'Emmanuel', lastName: 'Chinaza' },
    { firstName: 'Chidimma', lastName: 'Chukwu' },
    { firstName: 'Simon', lastName: 'Offor' },
    { firstName: 'Divine', lastName: 'Chukwu' },
    { firstName: 'Confidence', lastName: 'Okenyi' },
    { firstName: 'Chisom', lastName: 'Okafor' },
    { firstName: 'Tricia', lastName: 'Amatu' },
    { firstName: 'Grace', lastName: 'Aliobi' },
    { firstName: 'Marvellous', lastName: 'Okoro' },
    // Explicitly added by user request
    { firstName: 'Precious', lastName: 'Onaga', dob: new Date('2026-02-11') },
    // A few more from the analysis list
    { firstName: 'Chinaza', lastName: 'Emmanuel' }, // Assuming double entry? Check later
    { firstName: 'Damian', lastName: 'Onaga' },
];

async function main() {
    console.log(`Adding ${newMembers.length} new members...`);

    // Get tenant ID
    const tenant = await prisma.tenant.findFirst({ where: { subdomain: 'dcnlr' } });
    if (!tenant) throw new Error("Tenant not found");

    // Get last member code to increment
    const lastMember = await prisma.member.findFirst({
        where: { tenantId: tenant.id, memberCode: { not: null } },
        orderBy: { createdAt: 'desc' }, // Order by creation to get latest
        // Actually best to parse codes:
    });

    // Let's just count and append for now to be safe or find max
    const allMembers = await prisma.member.findMany({
        where: { tenantId: tenant.id, memberCode: { not: null } },
        select: { memberCode: true }
    });

    let maxCode = 0;
    allMembers.forEach(m => {
        const c = parseInt(m.memberCode);
        if (!isNaN(c) && c > maxCode) maxCode = c;
    });

    let currentCode = maxCode + 1;

    for (const m of newMembers) {
        // Check exact duplication
        const exists = await prisma.member.findFirst({
            where: {
                firstName: m.firstName,
                lastName: m.lastName,
                tenantId: tenant.id
            }
        });

        if (exists) {
            console.log(`Skipping ${m.firstName} ${m.lastName} (Already exists)`);
            continue;
        }

        await prisma.member.create({
            data: {
                firstName: m.firstName,
                lastName: m.lastName,
                memberCode: currentCode.toString().padStart(3, '0'),
                status: 'ACTIVE',
                tenantId: tenant.id,
                dob: m.dob || null
            }
        });
        console.log(`✅ Added: ${m.firstName} ${m.lastName} (Code: ${currentCode})`);
        currentCode++;
    }

    console.log("Done!");
}

main()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
