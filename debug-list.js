
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    const members = await prisma.member.findMany({
        where: { tenant: { subdomain: 'dcnlr' } },
        select: { memberCode: true, firstName: true, lastName: true },
        orderBy: { memberCode: 'asc' } // Start with String sort to see if that's the issue
    });

    console.log("--- Member List (Sorted by Code) ---");
    members.forEach(m => {
        console.log(`[${m.memberCode}] ${m.firstName} ${m.lastName}`);
    });

    // Explicit check
    const ogwo = members.find(m => m.lastName.includes('Ogwo'));
    const ebere = members.find(m => m.lastName.includes('Loveth'));
    if (ogwo && ebere) {
        console.log(`\nVerification: Ogwo (${ogwo.memberCode}) vs Ebere (${ebere.memberCode})`);
        console.log(parseInt(ogwo.memberCode) < parseInt(ebere.memberCode) ? "✅ Correct: Ogwo < Ebere" : "❌ Incorrect: Ogwo > Ebere");
    }
}

main()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
