const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const TENANT_ID = '322d5480-35b4-4891-94e3-d423df80c769'; // Dominion City Nike Lake Road

const members = [
    {
        firstName: 'Mena',
        lastName: 'Raphael',
        phone: '08106585118',
        address: 'Trans Ekulu',
        occupation: 'Student',
        dob: new Date('2000-05-26'), // Estimated year
        maritalStatus: 'SINGLE',
        gender: 'FEMALE',
        status: 'MEMBER'
    },
    {
        firstName: 'Eze Loveth',
        lastName: 'Ajah',
        phone: '08118461703',
        address: 'Corner Stone',
        occupation: 'P/Servant',
        dob: new Date('1990-10-10'), // Estimated year
        maritalStatus: 'MARRIED',
        gender: 'FEMALE',
        status: 'MEMBER'
    },
    {
        firstName: 'Chukwu',
        lastName: 'Peace',
        phone: '07062131821',
        address: 'No 6 Akpogoe',
        occupation: 'Business',
        maritalStatus: 'SINGLE',
        gender: 'FEMALE',
        status: 'MEMBER'
    },
    {
        firstName: 'Aliebe',
        lastName: 'Grace',
        phone: '07019310970',
        address: 'Ugbanu II',
        occupation: 'Hairdressing',
        maritalStatus: 'MARRIED',
        gender: 'FEMALE',
        status: 'MEMBER'
    },
    {
        firstName: 'Okoro Grace',
        lastName: 'N.',
        phone: '08035502498',
        address: 'New GRA',
        occupation: 'Business',
        maritalStatus: 'MARRIED',
        gender: 'FEMALE',
        status: 'MEMBER'
    },
    {
        firstName: 'Chukuwu',
        lastName: 'Gloria',
        phone: '08070265110',
        maritalStatus: 'MARRIED',
        gender: 'FEMALE',
        status: 'MEMBER'
    },
    {
        firstName: 'Rejoice',
        lastName: 'Chukwujekwu',
        phone: '9167696059',
        dob: new Date('2011-06-22'),
        maritalStatus: 'SINGLE',
        gender: 'FEMALE',
        status: 'VISITOR' // Guest card
    },
    {
        firstName: 'Chinelo Joy',
        lastName: 'Onovo',
        phone: '08167572505',
        address: '15 Onuakpa Street, Abakpa',
        occupation: 'Hair stylist',
        maritalStatus: 'SINGLE',
        gender: 'FEMALE',
        status: 'VISITOR' // Guest card
    },
    {
        firstName: 'Regina',
        lastName: 'Iloegbunam',
        phone: '09157308870',
        address: 'No 2 Egbunona Street',
        occupation: 'Apprentist',
        dob: new Date('2007-10-20'),
        maritalStatus: 'SINGLE',
        gender: 'FEMALE',
        status: 'VISITOR' // Guest card
    },
    {
        firstName: 'Euphemia Chiamaka',
        lastName: 'Akpa',
        phone: '08075872678',
        address: 'Ugbanu II',
        occupation: 'Hair stylist',
        maritalStatus: 'SINGLE',
        gender: 'FEMALE',
        status: 'VISITOR' // Guest card
    }
];

const attendanceData = [
    {
        date: new Date('2026-01-31'),
        serviceType: 'SUNDAY_SERVICE',
        totalAttendance: 17, // Written on top of sheet
        menCount: 0,
        womenCount: 6, // 6 on the list
        childrenCount: 0,
        notes: 'Monthly Attendance Sheet'
    },
    {
        date: new Date('2026-02-08'),
        serviceType: 'SUNDAY_SERVICE',
        totalAttendance: 2, // 2 guest cards
        menCount: 0,
        womenCount: 2,
        childrenCount: 0,
        notes: 'Guest cards processed'
    },
    {
        date: new Date('2026-02-15'),
        serviceType: 'SUNDAY_SERVICE',
        totalAttendance: 2, // 2 guest cards
        menCount: 0,
        womenCount: 2,
        childrenCount: 0,
        notes: 'Guest cards processed'
    }
];

async function main() {
    console.log('--- Starting Data Update for Nike Lake Road ---');

    // 1. Members
    for (const member of members) {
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

    // 2. Service Reports
    for (const report of attendanceData) {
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
                data: report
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

    console.log('--- Data Update Complete ---');
}

main()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
