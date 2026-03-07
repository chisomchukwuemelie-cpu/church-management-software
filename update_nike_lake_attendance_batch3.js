const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const TENANT_ID = '322d5480-35b4-4891-94e3-d423df80c769';

async function main() {
    console.log('--- Starting Data Update Batch 3 (Notes Fix) ---');

    const guests = [
        {
            firstName: 'Gilbert',
            lastName: 'Chukwunemelie',
            email: null,
            phone: '09033205531',
            gender: 'MALE',
            maritalStatus: 'SINGLE',
            occupation: 'Blogger',
            status: 'VISITOR',
            notesContent: 'Impressed by The Word. Interested in Media department. Prayer: Finance for business.',
            dob: new Date('1998-10-28'),
        },
        {
            firstName: 'Daniel',
            lastName: 'Chukwujetwu',
            email: 'danielchukwujetwu@gmail.com',
            phone: '09076221717',
            gender: 'MALE',
            maritalStatus: 'SINGLE',
            occupation: 'Student',
            status: 'VISITOR',
            notesContent: 'Invited. Impressed by Preaching. Interested in Choir. Prayer: My life and education.',
            dob: new Date('2006-10-11'),
        }
    ];

    for (const guest of guests) {
        const { notesContent, ...data } = guest;
        try {
            const existingMember = await prisma.member.findFirst({
                where: { phone: data.phone }
            });

            let member;
            if (existingMember) {
                member = await prisma.member.update({
                    where: { id: existingMember.id },
                    data: { ...data, tenantId: TENANT_ID }
                });
                console.log(`Updated existing guest: ${data.firstName} ${data.lastName}`);
            } else {
                member = await prisma.member.create({
                    data: { ...data, tenantId: TENANT_ID }
                });
                console.log(`Created new guest: ${data.firstName} ${data.lastName}`);
            }

            // Handle Note creation
            if (notesContent && member) {
                // Check if this note already exists to avoid duplication on retries
                const existingNote = await prisma.note.findFirst({
                    where: {
                        memberId: member.id,
                        content: notesContent
                    }
                });

                if (!existingNote) {
                    await prisma.note.create({
                        data: {
                            content: notesContent,
                            memberId: member.id,
                            type: 'GENERAL'
                        }
                    });
                    console.log(`Added note for ${data.firstName}`);
                }
            }
        } catch (e) {
            console.error(`Error processing ${data.firstName}:`, e.message);
        }
    }

    // Update Feb 8th Attendance
    const FEB_08 = new Date('2026-02-08');
    const existingReport = await prisma.serviceReport.findFirst({
        where: { date: FEB_08, tenantId: TENANT_ID }
    });

    if (existingReport) {
        await prisma.serviceReport.update({
            where: { id: existingReport.id },
            data: {
                totalAttendance: 5,
                firstTimers: 5
            }
        });
        console.log(`Updated Feb 8th attendance to 5.`);
    }

    console.log('--- Batch 3 Complete ---');
}

main()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
