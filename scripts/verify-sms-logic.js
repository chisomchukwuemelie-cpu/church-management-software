
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
    console.log('--- Verifying SMS and Departments Logic ---');

    // 1. Verify Departments
    console.log('\n1. Checking Departments...');
    const departments = await prisma.department.findMany();
    console.log(`Found ${departments.length} departments.`);
    if (departments.length === 0) {
        console.log('   Creating a dummy department for testing...');
        const newDept = await prisma.department.create({
            data: { name: 'Tech Team', description: 'AV and IT' }
        });
        console.log(`   Created department: ${newDept.name} (${newDept.id})`);
    }

    // 2. Verify Members (we need membes to test filters)
    console.log('\n2. Checking Members...');
    const members = await prisma.member.findMany();
    console.log(`Found ${members.length} members.`);

    // Ensure we have at least one worker and leader for testing
    const workerCount = await prisma.member.count({ where: { status: 'WORKER' } });
    const leaderCount = await prisma.member.count({ where: { status: 'LEADER' } });

    if (workerCount === 0) {
        console.log('   Creating a dummy WORKER member...');
        await prisma.member.create({
            data: { firstName: 'John', lastName: 'Worker', status: 'WORKER', email: 'worker@test.com' }
        });
    }
    if (leaderCount === 0) {
        console.log('   Creating a dummy LEADER member...');
        await prisma.member.create({
            data: { firstName: 'Jane', lastName: 'Leader', status: 'LEADER', email: 'leader@test.com' }
        });
    }


    // 3. Test SMS Logic (Simulating route logic)
    console.log('\n3. Testing SMS Recipient Logic...');

    async function testRecipientCount(type, filter) {
        let count = 0;
        if (type === 'ALL') {
            count = await prisma.member.count();
        } else if (type === 'DEPARTMENT') {
            count = await prisma.departmentMember.count({ where: { departmentId: filter } });
        } else if (type === 'WORKERS') {
            count = await prisma.member.count({ where: { status: 'WORKER' } });
        } else if (type === 'LEADERS') {
            count = await prisma.member.count({ where: { status: 'LEADER' } });
        } else if (type === 'BIRTHDAY') {
            const today = new Date();
            const allMembers = await prisma.member.findMany({ select: { dob: true } });
            count = allMembers.filter(m => {
                if (!m.dob) return false;
                const d = new Date(m.dob);
                return d.getDate() === today.getDate() && d.getMonth() === today.getMonth();
            }).length;
        }
        return count;
    }

    console.log('   Testing WORKERS count:', await testRecipientCount('WORKERS'));
    console.log('   Testing LEADERS count:', await testRecipientCount('LEADERS'));
    console.log('   Testing ALL count:', await testRecipientCount('ALL'));
    console.log('   Testing BIRTHDAY count:', await testRecipientCount('BIRTHDAY'));

    console.log('\n--- Verification Complete ---');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
