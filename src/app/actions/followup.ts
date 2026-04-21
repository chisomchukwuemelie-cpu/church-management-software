"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";

export async function createPastoralFollowUp(memberId: string, type: string, notes: string) {
    const session = await auth();
    const tenantId = session?.user?.tenantId;

    if (!tenantId) {
        throw new Error("Unauthorized pastoral assignment");
    }

    try {
        // Find if this specific followup already exists to prevent duplicate tasks
        const existing = await prisma.followUp.findFirst({
            where: {
                memberId: memberId,
                type: type,
                status: "PENDING"
            }
        });

        if (existing) return { success: true, message: "Follow-up already pending" };

        const followup = await prisma.followUp.create({
            data: {
                memberId: memberId,
                type: type, // CALL, VISIT
                status: "PENDING",
                notes: notes,
                // Assign logic could randomly select a Pastor, or just assign to the system (null) for anyone to grab
                assignedToId: null,
            }
        });

        revalidatePath("/admin/retention");
        return { success: true, data: followup };
    } catch (error: any) {
        return { success: false, error: error.message };
    }
}

export async function getPendingFollowups() {
    const session = await auth();
    const tenantId = session?.user?.tenantId;
    if (!tenantId) return [];

    return await prisma.followUp.findMany({
        where: {
            member: { tenantId },
            status: "PENDING"
        },
        include: { member: true },
        orderBy: { createdAt: "desc" },
        take: 10
    });
}

export async function markFollowUpComplete(followUpId: string, closingNotes?: string) {
    const session = await auth();
    const tenantId = session?.user?.tenantId;

    if (!tenantId) {
        throw new Error("Unauthorized");
    }

    try {
        const followup = await prisma.followUp.update({
            where: { id: followUpId },
            data: {
                status: "COMPLETED",
                notes: closingNotes ? undefined : undefined, // Replace/append logic could go here
                completedAt: new Date()
            }
        });

        revalidatePath("/admin/retention");
        return { success: true, data: followup };
    } catch (error: any) {
        return { success: false, error: error.message };
    }
}
