
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function check() {
    console.log('--- Prisma Client Properties ---');
    const props = Object.keys(prisma);
    console.log('VolunteerAssignment exists:', props.includes('volunteerAssignment'));
    console.log('Member exists:', props.includes('member'));
    console.log('Event exists:', props.includes('event'));
    process.exit(0);
}

check().catch(e => {
    console.error(e);
    process.exit(1);
});
