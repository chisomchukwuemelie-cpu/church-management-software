
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

export async function GET() {
    const session = await auth();
    if (!session) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    try {
        const members = await prisma.member.findMany({
            include: {
                departmentMembers: {
                    include: {
                        department: true
                    }
                }
            },
            orderBy: {
                lastName: 'asc'
            }
        });
        return NextResponse.json(members);
    } catch (error) {
        console.error("Failed to fetch members:", error);
        return NextResponse.json({ error: "Failed to fetch members" }, { status: 500 });
    }
}

export async function POST(req: Request) {
    const session = await auth();
    if (!session) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    try {
        const body = await req.json();
        const { firstName, lastName, email, phone, address, status, departmentIds } = body;

        const member = await prisma.member.create({
            data: {
                firstName,
                lastName,
                email: email || null,
                phone,
                address,
                status: status || 'VISITOR',
                departmentMembers: departmentIds && departmentIds.length > 0 ? {
                    create: departmentIds.map((deptId: string) => ({
                        departmentId: deptId
                    }))
                } : undefined
            },
            include: {
                departmentMembers: true
            }
        });

        return NextResponse.json(member);
    } catch (error) {
        console.error("Create Member Error:", error);
        return NextResponse.json({ error: "Failed to create member" }, { status: 500 });
    }
}
