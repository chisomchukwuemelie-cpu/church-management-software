import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/auth';
import { getMonth, getDate } from 'date-fns';

export async function GET() {
    try {
        const session = await auth();
        const tenantId = session?.user?.tenantId;
        if (!tenantId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        // Fetch members with DOB for this tenant
        const members = await prisma.member.findMany({
            where: {
                tenantId,
                dob: { not: null }
            },
            select: {
                id: true,
                firstName: true,
                lastName: true,
                dob: true
            }
        });

        const today = new Date();
        const currentMonth = getMonth(today);

        // Filter for current month birthdays
        const upcomingBirthdays = members.filter(member => {
            if (!member.dob) return false;
            const dob = new Date(member.dob);
            return getMonth(dob) === currentMonth;
        }).map(member => ({
            ...member,
            day: getDate(new Date(member.dob!))
        })).sort((a, b) => a.day - b.day);

        return NextResponse.json(upcomingBirthdays);
    } catch (error) {
        console.error("Error fetching birthdays:", error);
        return NextResponse.json({ error: 'Failed to fetch birthdays' }, { status: 500 });
    }
}
