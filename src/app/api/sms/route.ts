import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { recipientType, recipientFilter, body: messageBody } = body;

        let recipientNumbers: string[] = [];
        let recipientCount = 0;

        // Logic to calculate recipient count and fetch numbers based on filter
        if (recipientType === 'ALL') {
            const members = await prisma.member.findMany({ select: { phone: true } });
            recipientNumbers = members.map(m => m.phone).filter(Boolean) as string[];
        } else if (recipientType === 'DEPARTMENT') {
            const members = await prisma.departmentMember.findMany({
                where: { departmentId: recipientFilter },
                include: { member: { select: { phone: true } } }
            });
            recipientNumbers = members.map(m => m.member.phone).filter(Boolean) as string[];
        } else if (recipientType === 'WORKERS') {
            const members = await prisma.member.findMany({
                where: { status: 'WORKER' },
                select: { phone: true }
            });
            recipientNumbers = members.map(m => m.phone).filter(Boolean) as string[];
        } else if (recipientType === 'REGULAR') {
            const members = await prisma.member.findMany({
                where: { status: 'REGULAR' },
                select: { phone: true }
            });
            recipientNumbers = members.map(m => m.phone).filter(Boolean) as string[];
        } else if (recipientType === 'BIRTHDAY') {
            const today = new Date();
            const allMembers = await prisma.member.findMany({ select: { phone: true, dob: true } });
            recipientNumbers = allMembers.filter(m => {
                if (!m.dob) return false;
                const d = new Date(m.dob);
                return d.getDate() === today.getDate() && d.getMonth() === today.getMonth();
            }).map(m => m.phone).filter(Boolean) as string[];
        }

        recipientCount = recipientNumbers.length;

        // Actually send the message if there are recipients
        let sendResult = { success: true, messageId: undefined as string | undefined };
        if (recipientNumbers.length > 0) {
            const { smsClient } = await import('@/lib/sms/client');
            // Check if Termii or Twilio
            const provider = process.env.SMS_PROVIDER?.toUpperCase();

            // Termii/Twilio usually handles bulk or we loop if the provider client is simple
            // Our updated TermiiProvider handles arrays
            const result = await smsClient.send(recipientNumbers.join(","), messageBody);
            sendResult = { success: result.success, messageId: result.messageId };
        }

        // Create the message log
        const message = await prisma.message.create({
            data: {
                recipientType,
                recipientFilter,
                recipientCount,
                body: messageBody,
                status: sendResult.success ? 'SENT' : 'FAILED',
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
