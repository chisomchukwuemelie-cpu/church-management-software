"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function getMemberProfile() {
    const session = await auth();
    if (!session || !session.user?.email) return null;

    try {
        // Find member by email linked to the session user
        // Assuming the auth user email matches the member email
        const member = await prisma.member.findFirst({
            where: { email: session.user.email },
            include: {
                household: {
                    include: {
                        members: true
                    }
                },
                attendances: {
                    take: 5,
                    orderBy: {
                        event: { date: "desc" }
                    },
                    include: { event: true }
                }
            }
        });

        return member;
    } catch (error) {
        console.error("Error fetching member profile:", error);
        return null;
    }
}

export async function getMemberQRCode(memberId: string) {
    // In a real app, this might generate a signed token.
    // For now, we just return the ID which the frontend will convert to QR.
    return memberId;
}
