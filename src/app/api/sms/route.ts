import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { recipientType, recipientFilter, body: messageBody } = body;

        let recipientCount = 0;

        // Logic to calculate recipient count based on filter
        // In a real app, this would query the Member table
        // For now, we'll estimate or count real members
        if (recipientType === 'ALL') {
            recipientCount = await prisma.member.count();
        } else if (recipientType === 'DEPARTMENT') {
            recipientCount = await prisma.departmentMember.count({
                where: { departmentId: recipientFilter }
            });
        } else if (recipientType === 'WORKERS') {
            recipientCount = await prisma.member.count({
                where: { status: 'WORKER' }
            });
        } else if (recipientType === 'LEADERS') {
            recipientCount = await prisma.member.count({
                where: { status: 'LEADER' } // Note: The schema has 'LEADER' in status enum comment
            });
        } else if (recipientType === 'BIRTHDAY') {
            const today = new Date();
            // Prisma doesn't always support date function filtering easily across all DBs, 
            // but for SQLite/Postgres we can often do raw queries or fetch-and-filter 
            // for simple cases. For a small church app, fetch-and-filter is safe.

            // However, let's try to do it efficiently if possible. 
            // Since we only need the count for log purposes right now:
            const allMembers = await prisma.member.findMany({
                select: { dob: true }
            });

            recipientCount = allMembers.filter(m => {
                if (!m.dob) return false;
                const d = new Date(m.dob);
                return d.getDate() === today.getDate() && d.getMonth() === today.getMonth();
            }).length;
        }

        // Create the message log
        const message = await prisma.message.create({
            data: {
                recipientType,
                recipientFilter,
                recipientCount,
                body: messageBody,
                status: 'SENT', // Assuming success for now
            }
        });

        return NextResponse.json(message);
    } catch (error) {
        console.error("Error sending SMS:", error);
        return NextResponse.json({ error: 'Failed to send SMS' }, { status: 500 });
    }
}

export async function GET() {
    try {
        const messages = await prisma.message.findMany({
            orderBy: { sentAt: 'desc' }
        });
        return NextResponse.json(messages);
    } catch (_error) {
        return NextResponse.json({ error: 'Failed to fetch messages' }, { status: 500 });
    }
}
