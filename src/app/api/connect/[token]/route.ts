import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/**
 * GET /api/connect/[token]
 * Public endpoint — validates an onboarding token and returns the member's
 * profile + group links (role-based + department-specific).
 * Token is NOT marked as used here (it's read-only).
 */
export async function GET(
    _req: NextRequest,
    { params }: { params: Promise<{ token: string }> }
) {
    const { token } = await params;

    if (!token) {
        return NextResponse.json({ error: "No token provided" }, { status: 400 });
    }

    const record = await prisma.onboardingToken.findUnique({
        where: { token },
        include: {
            member: {
                select: {
                    firstName: true,
                    lastName: true,
                    role: true,
                    avatar: true,
                    departmentMembers: {
                        include: {
                            department: {
                                select: { name: true, whatsappLink: true }
                            }
                        }
                    },
                    tenant: {
                        select: {
                            name: true,
                            logo: true,
                            settings: {
                                select: {
                                    whatsappGroupLink: true,
                                    workersGroupLink: true,
                                    leadersGroupLink: true,
                                    pastorsGroupLink: true,
                                }
                            }
                        }
                    }
                }
            }
        }
    });

    if (!record) {
        return NextResponse.json({ error: "Invalid link" }, { status: 404 });
    }
    if (record.expiresAt < new Date()) {
        return NextResponse.json({ error: "This link has expired. Please contact your church." }, { status: 410 });
    }

    return NextResponse.json({ member: record.member });
}
