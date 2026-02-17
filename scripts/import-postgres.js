
const { PrismaClient } = require('@prisma/client');
const fs = require('fs');

const prisma = new PrismaClient();

async function main() {
    const data = JSON.parse(fs.readFileSync('prisma/dump.json', 'utf8'));

    try {
        console.log('Starting import to PostgreSQL...');

        // 1. Tenants
        if (data.tenants) {
            console.log(`Importing ${data.tenants.length} tenants...`);
            for (const tenant of data.tenants) {
                await prisma.tenant.upsert({
                    where: { id: tenant.id },
                    create: tenant,
                    update: tenant,
                });
            }
        }

        // 2. Plans
        if (data.plans) {
            console.log(`Importing ${data.plans.length} plans...`);
            for (const plan of data.plans) {
                await prisma.plan.upsert({
                    where: { id: plan.id },
                    create: plan,
                    update: plan,
                });
            }
        }

        // 3. Subscriptions
        if (data.subscriptions) {
            console.log(`Importing ${data.subscriptions.length} subscriptions...`);
            for (const sub of data.subscriptions) {
                await prisma.subscription.upsert({
                    where: { id: sub.id },
                    create: sub,
                    update: sub,
                });
            }
        }

        // 4. Users
        if (data.users) {
            console.log(`Importing ${data.users.length} users...`);
            for (const user of data.users) {
                await prisma.user.upsert({
                    where: { id: user.id },
                    create: user,
                    update: user,
                });
            }
        }

        // 5. Members
        if (data.members) {
            console.log(`Importing ${data.members.length} members...`);
            for (const member of data.members) {
                await prisma.member.upsert({
                    where: { id: member.id },
                    create: member,
                    update: member,
                });
            }
        }

        // 6. Departments
        if (data.departments) {
            console.log(`Importing ${data.departments.length} departments...`);
            for (const dept of data.departments) {
                await prisma.department.upsert({
                    where: { id: dept.id },
                    create: dept,
                    update: dept,
                });
            }
        }

        // 7. DepartmentMembers
        if (data.departmentMembers) {
            console.log(`Importing ${data.departmentMembers.length} department members...`);
            for (const dm of data.departmentMembers) {
                await prisma.departmentMember.upsert({
                    where: { id: dm.id },
                    create: dm,
                    update: dm,
                });
            }
        }

        // 8. ServiceReports
        if (data.serviceReports) {
            console.log(`Importing ${data.serviceReports.length} service reports...`);
            for (const report of data.serviceReports) {
                await prisma.serviceReport.upsert({
                    where: { id: report.id },
                    create: report,
                    update: report,
                });
            }
        }

        // 9. Attendances
        if (data.attendances) {
            console.log(`Importing ${data.attendances.length} attendances...`);
            for (const att of data.attendances) {
                await prisma.attendance.upsert({
                    where: { id: att.id },
                    create: att,
                    update: att,
                });
            }
        }

        console.log('Import to PostgreSQL completed successfully!');
    } catch (error) {
        console.error('Error importing data:', error);
    } finally {
        await prisma.$disconnect();
    }
}

main();
