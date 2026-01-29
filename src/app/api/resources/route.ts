
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { auth } from "@/auth";

export async function GET() {
    try {
        const resources = await prisma.resource.findMany({
            orderBy: { createdAt: 'desc' }
        });
        return NextResponse.json(resources);
    } catch (error) {
        return NextResponse.json({ error: "Failed to fetch resources" }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const session = await auth();
        // if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const body = await req.json();
        const { title, author, type, description, coverUrl, purchaseUrl, isFree } = body;

        const resource = await prisma.resource.create({
            data: {
                title,
                author,
                type,
                description,
                coverUrl,
                purchaseUrl,
                isFree
            }
        });
        return NextResponse.json(resource);
    } catch (error) {
        return NextResponse.json({ error: "Failed to create resource" }, { status: 500 });
    }
}
