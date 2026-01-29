import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const type = searchParams.get("type"); // 'departments' | 'homecells' | null (both)

        let data: any = {};

        if (!type || type === "departments") {
            data.departments = await prisma.department.findMany({
                include: {
                    _count: { select: { members: true } }
                }
            });
        }

        if (!type || type === "homecells") {
            data.homecells = await prisma.homeCell.findMany({
                include: {
                    _count: { select: { members: true } }
                }
            });
        }

        return NextResponse.json({ success: true, data });
    } catch (error) {
        return NextResponse.json({ success: false, error: "Failed to fetch units" }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { name, type, description, address } = body;

        if (!name || !type) {
            return NextResponse.json({ success: false, error: "Name and type are required" }, { status: 400 });
        }

        let result;

        if (type === "department") {
            result = await prisma.department.create({
                data: { name, description }
            });
        } else if (type === "homecell") {
            result = await prisma.homeCell.create({
                data: { name, address }
            });
        } else {
            return NextResponse.json({ success: false, error: "Invalid type" }, { status: 400 });
        }

        return NextResponse.json({ success: true, data: result });
    } catch (error) {
        return NextResponse.json({ success: false, error: "Failed to create unit" }, { status: 500 });
    }
}
