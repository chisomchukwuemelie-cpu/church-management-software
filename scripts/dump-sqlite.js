
const { PrismaClient } = require('@prisma/client');
const fs = require('fs');

const prisma = new PrismaClient();

async function main() {
    const data = {};

    try {
        // Core data
        data.tenants = await prisma.tenant.findMany();
        data.plans = await prisma.plan.findMany();
        data.subscriptions = await prisma.subscription.findMany();
        data.users = await prisma.user.findMany();
        data.members = await prisma.member.findMany();
        data.departments = await prisma.department.findMany();
        data.departmentMembers = await prisma.departmentMember.findMany();
        data.serviceReports = await prisma.serviceReport.findMany();
        data.attendances = await prisma.attendance.findMany();
        data.settings = await prisma.settings.findMany();

        // Additional if they exist
        try { data.homeCells = await prisma.homeCell.findMany(); } catch (e) { }
        try { data.events = await prisma.event.findMany(); } catch (e) { }
        try { data.announcements = await prisma.announcement.findMany(); } catch (e) { }
        try { data.feedback = await prisma.feedback.findMany(); } catch (e) { }

        fs.writeFileSync('prisma/dump.json', JSON.stringify(data, null, 2));
        console.log('Data dumped to prisma/dump.json');
    } catch (error) {
        console.error('Error dumping data:', error);
    } finally {
        await prisma.$disconnect();
    }
}

main();
