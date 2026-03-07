import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
    const session = await auth();
    if (!session?.user?.tenantId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        // Get the member record linked to this user's email
        const member = await prisma.member.findFirst({
            where: {
                OR: [
                    { email: session.user.email || undefined },
                    { phone: (session.user as any).phone || undefined },
                ],
                tenantId: session.user.tenantId
            },
            select: {
                id: true,
                firstName: true,
                lastName: true,
                memberCode: true,
                status: true,
                avatar: true,
                email: true,
                phone: true,
                gender: true,
            }
        });

        return NextResponse.json({
            user: {
                name: session.user.name,
                email: session.user.email,
                role: (session.user as any).role,
            },
            member: member || null
        });
    } catch (error) {
        console.error("API /me error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
