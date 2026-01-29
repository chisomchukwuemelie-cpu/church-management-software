
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
    try {
        const events = await prisma.event.findMany({
            include: {
                _count: {
                    select: { attendances: true }
                }
            },
            orderBy: { date: 'desc' }
        });
        return NextResponse.json(events);
    } catch (_error) {
        return NextResponse.json({ error: 'Failed to fetch events' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { name, type, date, description } = body;

        const event = await prisma.event.create({
            data: {
                name,
                type,
                date: new Date(date),
                description
            }
        });

        return NextResponse.json(event);
    } catch (error) {
        console.error("Error creating event:", error);
        return NextResponse.json({ error: 'Failed to create event' }, { status: 500 });
    }
}
