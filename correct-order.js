
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const additionalMembers = require('./additional_members.json');

async function main() {
    console.log("Starting Correct Order Serialization...");

    // 1. Fetch all existing members
    const allMembers = await prisma.member.findMany({
        where: { tenant: { subdomain: 'dcnlr' } }
    });
    console.log(`Loaded ${allMembers.length} members from DB.`);

    // 2. Identify "Paper List" members (from additional_members.json)
    const paperNames = additionalMembers.map(m => m.name.toLowerCase());

    // 3. Separate DB members
    const pastors = [];
    const paperListMembers = new Array(paperNames.length).fill(null);

    for (const member of allMembers) {
        const fullName = `${member.firstName} ${member.lastName}`.toLowerCase().trim();
        const altName = `${member.lastName} ${member.firstName}`.toLowerCase().trim();

        // precise match?
        // Note: additional_members might have only "First Last" but DB has "First Middle Last"
        // Let's rely on strict match first.

        const paperIndex = paperNames.findIndex(n => n === fullName || n === altName);

        if (paperIndex !== -1) {
            paperListMembers[paperIndex] = member;
        } else {
            pastors.push(member);
        }
    }

    // 4. Sort Pastors by createdAt
    pastors.sort((a, b) => a.createdAt - b.createdAt);

    // 5a. Check for missing matches
    paperListMembers.forEach((m, i) => {
        if (!m) console.log(`⚠️ Warning: Could not find DB record for paper member: ${additionalMembers[i].name}`);
    });

    // 5b. Combine Lists
    const validPaperMembers = paperListMembers.filter(m => m !== null);
    const finalList = [...pastors, ...validPaperMembers];

    console.log(`Re-ordering: ${pastors.length} Pastors + ${validPaperMembers.length} Paper Members = ${finalList.length} Total.`);

    // 6. Update memberCode
    console.log("Clearing existing codes...");
    // Update batch to avoid unique constraint collision
    await prisma.member.updateMany({
        where: { tenant: { subdomain: 'dcnlr' } },
        data: { memberCode: null }
    });

    let currentCode = 1;
    for (const member of finalList) {
        // Pad with zeros to ensures string sorting works (001, 002... 010... 100)
        const paddedCode = currentCode.toString().padStart(3, '0');
        await prisma.member.update({
            where: { id: member.id },
            data: { memberCode: paddedCode }
        });
        // process.stdout.write(`\rUpdated ${currentCode}/${finalList.length}`);
        currentCode++;
    }

    console.log("\n✅ Re-ordering Complete!");
}

main()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
