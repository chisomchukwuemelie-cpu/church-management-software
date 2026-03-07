"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";
import { getAtRiskMembers } from "./analytics";

export async function triggerFollowUpAutomations() {
    const session = await auth();
    const tenantId = session?.user?.tenantId;
    if (!tenantId) return { success: false, error: "Unauthorized" };

    const atRiskMembers = await getAtRiskMembers();

    // Only target those who are "DroppingOff" or "Inactive"
    const targets = atRiskMembers.filter(m => m.status === "DroppingOff" || m.status === "Inactive");

    if (targets.length === 0) return { success: true, count: 0 };

    let createdCount = 0;

    for (const member of targets) {
        // Check if a recent pending task already exists for this member
        const existing = await prisma.task.findFirst({
            where: {
                tenantId,
                title: { contains: member.name },
                status: "PENDING",
                createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } // Last 7 days
            }
        });

        if (!existing) {
            await prisma.task.create({
                data: {
                    tenantId,
                    title: `Follow up with ${member.name}`,
                    description: `Member engagement score has dropped to ${member.score} (${member.status}). Please reach out to check on them. Last seen: ${member.lastVisitDate ? new Date(member.lastVisitDate).toLocaleDateString() : 'Never'}.`,
                    status: "PENDING",
                    priority: member.status === "Inactive" ? "HIGH" : "MEDIUM",
                }
            });
            createdCount++;
        }
    }

    revalidatePath("/admin");
    return { success: true, count: createdCount };
}

export async function createManualFollowUp(memberId: string) {
    const session = await auth();
    const tenantId = session?.user?.tenantId;
    if (!tenantId) return { success: false, error: "Unauthorized" };

    const member = await prisma.member.findUnique({
        where: { id: memberId, tenantId }
    });

    if (!member) return { success: false, error: "Member not found" };

    await prisma.task.create({
        data: {
            tenantId,
            title: `Reach out to ${member.firstName} ${member.lastName}`,
            description: `Manual follow-up triggered from Engagement Watchlist.`,
            status: "PENDING",
            priority: "MEDIUM"
        }
    });

    revalidatePath("/admin");
    return { success: true };
}
