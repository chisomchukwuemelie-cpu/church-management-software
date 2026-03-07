const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const TENANT_ID = '322d5480-35b4-4891-94e3-d423df80c769'; // Nike Lake Road

const membersBatch2 = [
    {
        firstName: 'Udeh',
        lastName: 'Ebene',
        phone: '09122916265',
        address: 'Housing Estate',
        occupation: 'Civil Servant',
        maritalStatus: 'MARRIED',
        gender: 'FEMALE',
        dob: new Date('1990-10-10'),
        status: 'VISITOR', // Guest card
        joinedAt: new Date('2026-02-08')
    },
    {
        firstName: 'Henry C.',
        lastName: 'Onyia',
        phone: '08066181224',
        address: 'Timber Park',
        occupation: 'Civil Servant',
        maritalStatus: 'MARRIED',
        gender: 'MALE',
        status: 'MEMBER'
    },
    {
        firstName: 'Emekaognu',
        lastName: 'Chums',
        phone: '08118827761',
        address: 'Agmmin Street',
        occupation: 'Banking',
        maritalStatus: 'MARRIED',
        gender: 'MALE',
        status: 'MEMBER'
    },
    {
        firstName: 'Esther',
        lastName: 'John',
        phone: '070841108593',
        address: 'Nike Road',
        occupation: 'Business',
        maritalStatus: 'SINGLE',
        gender: 'FEMALE',
        status: 'MEMBER'
    },
    {
        firstName: 'Achu',
        lastName: 'Dominion',
        phone: '07084469024',
        address: 'Nike Road',
        occupation: 'Business',
        maritalStatus: 'MARRIED',
        gender: 'MALE',
        status: 'MEMBER'
    },
    {
        firstName: 'Tina',
        lastName: 'Duru',
        phone: '08161576990',
        address: 'Nike Road',
        occupation: 'Accountant',
        maritalStatus: 'MARRIED',
        gender: 'FEMALE',
        status: 'MEMBER'
    },
    {
        firstName: 'Obi-Obueze',
        lastName: 'Chinedu',
        phone: '08037193378',
        address: 'Upper North',
        occupation: 'Business',
        maritalStatus: 'MARRIED',
        gender: 'MALE',
        status: 'MEMBER'
    },
    {
        firstName: 'Kene',
        lastName: 'Eve',
        phone: '080660671535',
        address: 'Trans Ekulu',
        occupation: 'Teacher',
        maritalStatus: 'SINGLE',
        gender: 'FEMALE',
        status: 'MEMBER'
    }
];

const attendanceBatch2 = [
    {
        date: new Date('2026-02-15'),
        serviceType: 'SPECIAL_SERVICE', // Empower/Special
        totalAttendance: 72,
        menCount: 26,
        womenCount: 46,
        childrenCount: 0,
        notes: 'Empower Service 2nd Service'
    },
    {
        date: new Date('2026-02-08'),
        serviceType: 'SUNDAY_SERVICE',
        totalAttendance: 1, // Only Udeh Ebene guest card added this time
        menCount: 0,
        womenCount: 1,
        childrenCount: 0,
        notes: 'Additional Guest Card processing'
    }
];

async function main() {
    console.log('--- Starting Data Update Batch 2 ---');

    for (const member of membersBatch2) {
        let existing = await prisma.member.findFirst({
            where: {
                firstName: member.firstName,
                lastName: member.lastName,
                tenantId: TENANT_ID
            }
        });

        if (existing) {
            await prisma.member.update({
                where: { id: existing.id },
                data: member
            });
            console.log(`Updated member: ${member.firstName} ${member.lastName}`);
        } else {
            await prisma.member.create({
                data: {
                    ...member,
                    tenantId: TENANT_ID
                }
            });
            console.log(`Created member: ${member.firstName} ${member.lastName}`);
        }
    }

    for (const report of attendanceBatch2) {
        let existing = await prisma.serviceReport.findFirst({
            where: {
                date: report.date,
                tenantId: TENANT_ID,
                serviceType: report.serviceType
            }
        });

        if (existing) {
            await prisma.serviceReport.update({
                where: { id: existing.id },
                data: {
                    ...report,
                    totalAttendance: Math.max(existing.totalAttendance, report.totalAttendance),
                    menCount: Math.max(existing.menCount, report.menCount),
                    womenCount: Math.max(existing.womenCount, report.womenCount),
                }
            });
            console.log(`Updated service report for: ${report.date.toISOString().split('T')[0]}`);
        } else {
            await prisma.serviceReport.create({
                data: {
                    ...report,
                    tenantId: TENANT_ID
                }
            });
            console.log(`Created service report for: ${report.date.toISOString().split('T')[0]}`);
        }
    }

    console.log('--- Batch 2 Complete ---');
}

main()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
