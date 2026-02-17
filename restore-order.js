
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const importList = require('./members_import.json');
const additionalList = require('./additional_members.json');

async function main() {
    console.log("Restoring Order from Import File...");

    // 1. Build Master Name List
    // Start with the full import list
    let masterNames = importList.map(m => m.name.trim());

    // Append anyone from additionalList who isn't already in masterNames
    let newCount = 0;
    for (const m of additionalList) {
        const name = m.name.trim();
        // Check fuzzy match?
        const exists = masterNames.some(existing =>
            existing.toLowerCase() === name.toLowerCase()
        );

        if (!exists) {
            masterNames.push(name);
            newCount++;
        }
    }

    console.log(`Master List Size: ${masterNames.length} (Appended ${newCount} new from additional list)`);

    // 2. Fetch all DB members
    const dbMembers = await prisma.member.findMany({
        where: { tenant: { subdomain: 'dcnlr' } }
    });

    // 3. Map DB members to Master List
    // We want to handle name mismatches gracefully
    const finalSequence = [];
    const dbMemberMap = new Map();

    // Index DB members by lowercase name for lookup
    dbMembers.forEach(m => {
        const full = `${m.firstName} ${m.lastName}`.toLowerCase().trim();
        dbMemberMap.set(full, m);
        // Also map reverse just in case
        const reverse = `${m.lastName} ${m.firstName}`.toLowerCase().trim();
        if (!dbMemberMap.has(reverse)) dbMemberMap.set(reverse, m);
    });

    const notFoundInDB = [];

    for (const name of masterNames) {
        const lower = name.toLowerCase().trim();
        const member = dbMemberMap.get(lower);

        if (member) {
            // Check if already added (duplicates in name list?)
            if (!finalSequence.find(m => m.id === member.id)) {
                finalSequence.push(member);
            }
        } else {
            notFoundInDB.push(name);
        }
    }

    // 4. Handle "Orphans" (DB members not in Master List)
    // Only if there are any remaining?
    const orphans = dbMembers.filter(dbm => !finalSequence.some(fs => fs.id === dbm.id));
    if (orphans.length > 0) {
        console.log(`Found ${orphans.length} orphans in DB (not in import lists). Appending them at the end.`);
        orphans.forEach(o => finalSequence.push(o));
    }

    console.log(`Final Sequence Length: ${finalSequence.length}`);
    if (notFoundInDB.length > 0) {
        console.log(`⚠️ ${notFoundInDB.length} names from list not found in DB (e.g., ${notFoundInDB[0]})`);
    }

    // 5. Update Codes
    console.log("Clearing codes...");
    await prisma.member.updateMany({
        where: { tenant: { subdomain: 'dcnlr' } },
        data: { memberCode: null }
    });

    console.log("Applying new padded codes...");
    let currentCode = 1;
    for (const member of finalSequence) {
        const paddedCode = currentCode.toString().padStart(3, '0');
        await prisma.member.update({
            where: { id: member.id },
            data: { memberCode: paddedCode }
        });
        currentCode++;
    }

    console.log("✅ Order Restored!");
}

main()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
