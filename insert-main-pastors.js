
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    console.log("Fetching current members...");
    const members = await prisma.member.findMany({
        where: { tenant: { subdomain: 'dcnlr' } },
        orderBy: { memberCode: 'asc' }
    });

    console.log(`Found ${members.length} existing members. Shifting codes...`);

    // 1. clear codes to avoid uniqueness error
    await prisma.member.updateMany({
        where: { tenant: { subdomain: 'dcnlr' } },
        data: { memberCode: null }
    });

    // 2. Shift existing members (001 -> 003, etc)
    for (const member of members) {
        // We rely on the sort order we fetched them in. 
        // If sorting by memberCode was correct (001, 002...), then we just enumerate
        // But if memberCode was used, we can also parse it.
        // The robust way is to use the order from the array.
        // Original 001 is at index 0. We want it to be 003.
        // So newCode = index + 3.

        let newIdx = members.indexOf(member) + 3; // index 0 + 3 = 3 (003)
        let padded = newIdx.toString().padStart(3, '0');

        await prisma.member.update({
            where: { id: member.id },
            data: { memberCode: padded }
        });
    }
    console.log("Existing members shifted to 003+.");

    // 3. Create placeholders for 001 and 002
    // We need a way to know the tenantId. We can snag it from the first member.
    if (members.length === 0) throw new Error("No members found to get tenantId from");
    const tenantId = members[0].tenantId;

    console.log("Creating Main Pastor (001)...");
    await prisma.member.create({
        data: {
            firstName: "Main",
            lastName: "Pastor",
            title: "Pastor",
            status: "MEMBER",
            memberCode: "001",
            tenantId: tenantId,
            email: "pastor.main@placeholder.com" // Dummy email to avoid unique constraints if email is unique (chk schema?)
        }
    });

    console.log("Creating Pastor's Wife (002)...");
    await prisma.member.create({
        data: {
            firstName: "Pastor's",
            lastName: "Wife",
            title: "Mrs",
            status: "MEMBER",
            memberCode: "002",
            tenantId: tenantId,
            email: "pastor.wife@placeholder.com"
        }
    });

    console.log("✅ Done! 001 & 002 Created. Original list starts at 003.");
}

main()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
