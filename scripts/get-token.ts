import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
    const token = await prisma.onboardingToken.findFirst({
        select: { token: true, member: { select: { firstName: true, role: true, status: true } } },
    });

    if (token) {
        console.log("Token:", token.token);
        console.log("Member:", token.member?.firstName, "| Role:", token.member?.role, "| Status:", token.member?.status);
        console.log("URL: http://localhost:3000/connect/" + token.token);
    } else {
        console.log("No onboarding tokens found in DB.");
    }
}

main().catch(console.error).finally(() => prisma.$disconnect());
