import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/qr/member?code=MEM-2024-001
// Returns member data for QR scanner check-in
export async function GET(req: NextRequest) {
    const { searchParams } = new URL(req.url);
    const code = searchParams.get("code");
    const tenantId = searchParams.get("tenantId");

    if (!code) {
        return NextResponse.json({ error: "No code provided" }, { status: 400 });
    }

    try {
        const member = await prisma.member.findFirst({
            where: {
                OR: [
                    { memberCode: code },
                    { id: code }
                ],
                ...(tenantId ? { tenantId } : {})
            },
            select: {
                id: true,
                memberCode: true,
                firstName: true,
                lastName: true,
                avatar: true,
                status: true,
                title: true,
                phone: true,
                email: true,
                joinedAt: true,
                departmentMembers: {
                    include: {
                        department: { select: { name: true } }
                    }
                },
                homeCell: { select: { name: true } }
            }
        });

        if (!member) {
            return NextResponse.json({ error: "Member not found", found: false }, { status: 404 });
        }

        return NextResponse.json({ found: true, member });
    } catch (error) {
        console.error("QR lookup error:", error);
        return NextResponse.json({ error: "Lookup failed" }, { status: 500 });
    }
}
