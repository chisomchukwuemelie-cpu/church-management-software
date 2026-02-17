
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const additionalMembers = require('./additional_members.json');

async function main() {
    console.log("Starting Member Update & Serialization...");

    // 1. Fetch all existing members ordered by creation time (Import Order)
    const existingMembers = await prisma.member.findMany({
        where: { tenant: { subdomain: 'dcnlr' } }, // Ensure correct tenant
        orderBy: { createdAt: 'asc' }
    });

    console.log(`Found ${existingMembers.length} existing members.`);
    let currentCode = 1;
    let updatedCount = 0;
    let createdCount = 0;

    // 2. Iterate through existing members
    for (const member of existingMembers) {
        // Find match in additional_members to update details
        const matchIndex = additionalMembers.findIndex(m =>
            m.name.toLowerCase() === `${member.firstName} ${member.lastName}`.toLowerCase() ||
            m.name.toLowerCase() === `${member.lastName} ${member.firstName}`.toLowerCase()
        );

        let updateData = {
            memberCode: currentCode.toString()
        };

        if (matchIndex !== -1) {
            const match = additionalMembers[matchIndex];
            // Update fields if they were null/empty in DB but exist in new list
            if (!member.phone && match.phone) updateData.phone = match.phone;
            if (!member.address && match.address) updateData.address = match.address;
            if (!member.occupation && match.occupation) updateData.occupation = match.occupation;
            if (member.maritalStatus === 'SINGLE' && match.status) {
                // Update status if it differs? normalized.
                // match.status might be "Married"
                updateData.maritalStatus = match.status.toUpperCase() === 'MARRIED' ? 'MARRIED' : 'SINGLE';
            }

            // Remove from additionalMembers so we know what's left
            additionalMembers.splice(matchIndex, 1);
        }

        await prisma.member.update({
            where: { id: member.id },
            data: updateData
        });

        currentCode++;
        updatedCount++;
    }

    // 3. Create remaining NEW members
    console.log(`Creating ${additionalMembers.length} new members...`);

    // Need tenant ID
    const tenant = await prisma.tenant.findUnique({
        where: { id: existingMembers[0].tenantId } // Grab ID from first member
    });

    for (const m of additionalMembers) {
        // Split name
        const parts = m.name.split(' ');
        const firstName = parts[0];
        const lastName = parts.slice(1).join(' ') || '';

        await prisma.member.create({
            data: {
                memberCode: currentCode.toString(),
                firstName,
                lastName,
                phone: m.phone || null,
                address: m.address || null,
                occupation: m.occupation || null,
                maritalStatus: m.status?.toUpperCase() === 'MARRIED' ? 'MARRIED' : 'SINGLE',
                dob: new Date('1900-01-01'), // Default
                status: 'ACTIVE',
                tenantId: tenant.id
            }
        });
        currentCode++;
        createdCount++;
    }

    console.log(`✅ Finished! Total Serialized: ${currentCode - 1}`);
    console.log(`Updated: ${updatedCount}, Created: ${createdCount}`);
}

main()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
