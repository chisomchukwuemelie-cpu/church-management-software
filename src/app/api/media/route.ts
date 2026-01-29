
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { auth } from "@/auth";

export async function GET() {
    try {
        const media = await prisma.media.findMany({
            orderBy: { date: 'desc' }
        });
        return NextResponse.json(media);
    } catch (error) {
        return NextResponse.json({ error: "Failed to fetch media" }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const session = await auth();
        // if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const body = await req.json();
        const { title, type, url, preacher, date, series, description } = body;

        const media = await prisma.media.create({
            data: {
                title,
                type,
                url,
                preacher,
                series,
                description,
                date: new Date(date)
            }
        });
        return NextResponse.json(media);
    } catch (error) {
        return NextResponse.json({ error: "Failed to create media" }, { status: 500 });
    }
}
