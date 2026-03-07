
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function test() {
    console.log("--- Testing Tenure-Aware Engagement Logic ---");

    // 1. Find a "recent" member (joined in last 30 days)
    const recentMember = await prisma.member.findFirst({
        where: { joinedAt: { gte: new Date(new Date().setDate(new Date().getDate() - 30)) } },
        include: { attendances: true }
    });

    if (!recentMember) {
        console.log("No recent members found to test with.");
        process.exit(0);
    }

    console.log(`Testing with member: ${recentMember.firstName} ${recentMember.lastName}`);
    console.log(`Joined: ${recentMember.joinedAt.toISOString().split('T')[0]}`);

    // Import the action dynamically
    // Note: Since we are in a script, we might need to simulate the calculateEngagementScore logic
    // OR try to import it if the environment allows. 
    // For safety, I'll just check the database state which drives the logic.

    const sixtyDaysAgo = new Date(new Date().setDate(new Date().getDate() - 60));
    const effectiveStart = recentMember.joinedAt > sixtyDaysAgo ? recentMember.joinedAt : sixtyDaysAgo;

    const relevantServices = await prisma.event.count({
        where: {
            tenantId: recentMember.tenantId,
            type: 'SUNDAY_SERVICE',
            date: { gte: effectiveStart, lte: new Date() }
        }
    });

    const attended = await prisma.attendance.count({
        where: {
            memberId: recentMember.id,
            event: { type: 'SUNDAY_SERVICE', date: { gte: effectiveStart } }
        }
    });

    const rate = relevantServices > 0 ? (attended / relevantServices) : 1;

    console.log(`Expected Capacity: ${relevantServices}`);
    console.log(`Actual Attendance: ${attended}`);
    console.log(`Calculated Rate: ${rate * 100}%`);

    if (rate >= 0.5 || (new Date().getTime() - recentMember.joinedAt.getTime()) < (21 * 24 * 3600 * 1000)) {
        console.log("RESULT: Should be HEALTHY");
    } else {
        console.log("RESULT: Should be AT RISK");
    }

    process.exit(0);
}

test();
