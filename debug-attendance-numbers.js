const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    const start = new Date('2026-01-01');
    const end = new Date('2026-02-01');

    console.log(`Analyzing Service Reports between ${start.toISOString()} and ${end.toISOString()}...`);

    const reports = await prisma.serviceReport.findMany({
        where: {
            date: { gte: start, lt: end },
            serviceType: 'SUNDAY_SERVICE'
        },
        orderBy: { date: 'asc' }
    });

    console.log(`Found ${reports.length} reports.`);

    let totalAttendanceSum = 0;
    let adultAttendanceSum = 0;
    let maxTotal = 0;
    let maxAdult = 0;

    reports.forEach(r => {
        const adults = r.menCount + r.womenCount;
        const total = r.totalAttendance;

        console.log(`Date: ${r.date.toISOString().split('T')[0]} | Total: ${total} | Men: ${r.menCount} | Women: ${r.womenCount} | Children: ${r.childrenCount} | Adults: ${adults}`);

        totalAttendanceSum += total;
        adultAttendanceSum += adults;

        if (total > maxTotal) maxTotal = total;
        if (adults > maxAdult) maxAdult = adults;
    });

    const avgTotal = reports.length > 0 ? Math.round(totalAttendanceSum / reports.length) : 0;
    const avgAdult = reports.length > 0 ? Math.round(adultAttendanceSum / reports.length) : 0;

    console.log('--- Summary ---');
    console.log(`Average Total Attendance: ${avgTotal}`);
    console.log(`Average Adult Attendance: ${avgAdult}`);
    console.log(`Max Total Attendance: ${maxTotal}`);
    console.log(`Max Adult Attendance: ${maxAdult}`);
    console.log(`Sum Total Attendance: ${totalAttendanceSum}`);
    console.log(`Sum Adult Attendance: ${adultAttendanceSum}`);

    // Check chart data logic in route.ts (monthly average)
    // It sums totalAttendance / count
    console.log(`Monthly Logic (Total): ${Math.round(totalAttendanceSum / reports.length)}`);
    console.log(`Monthly Logic (Adults): ${Math.round(adultAttendanceSum / reports.length)}`);

}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
