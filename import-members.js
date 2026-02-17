
const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const prisma = new PrismaClient();

async function main() {
    const rawData = fs.readFileSync('members_import.json', 'utf8');
    const members = JSON.parse(rawData);

    // 1. Find the Tenant (Dominion City Nike Lake Road)
    const tenantId = '322d5480-35b4-4891-94e3-d423df80c769';
    const tenant = await prisma.tenant.findUnique({
        where: { id: tenantId }
    });

    if (!tenant) {
        console.error("❌ Tenant 'dcnikelakeroad' not found!");
        return;
    }

    console.log(`Starting Import for Tenant: ${tenant.name} (${tenant.id})`);
    console.log(`Found ${members.length} members to import...`);

    let successCount = 0;
    let failCount = 0;

    for (const m of members) {
        try {
            // Parse birthdays correctly
            let dob = null;
            if (m.birthday) {
                dob = new Date(m.birthday);
            }

            // Create Member
            await prisma.member.create({
                data: {
                    firstName: m.name.split(' ')[0], // Simple split
                    lastName: m.name.split(' ').slice(1).join(' '), // Rest of name
                    phone: m.phone || null,
                    email: null, // No emails in list
                    address: m.address || null,
                    occupation: m.occupation || null,
                    dob: dob,
                    status: 'ACTIVE',
                    maritalStatus: m.status?.toUpperCase() === 'MARRIED' ? 'MARRIED' : 'SINGLE', // Normalize
                    tenantId: tenant.id
                }
            });
            process.stdout.write('.');
            successCount++;
        } catch (error) {
            console.error(`\nFailed to import ${m.name}:`, error.message);
            failCount++;
        }
    }

    console.log(`\n\n✅ Import Complete!`);
    console.log(`Success: ${successCount}`);
    console.log(`Failed: ${failCount}`);
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
