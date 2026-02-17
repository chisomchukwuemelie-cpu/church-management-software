
"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";

/**
 * Identifies members who are at risk of churning (missing from services)
 * @param thresholdWeeks Number of weeks of absence to trigger an alert
 */
export async function getAtRiskMembers(thresholdWeeks: number = 2) {
    const session = await auth();
    if (!session?.user?.tenantId) return [];

    const tenantId = session.user.tenantId;
    const thresholdDate = new Date();
    thresholdDate.setDate(thresholdDate.getDate() - (thresholdWeeks * 7));

    // Define 'Active' as members who are not archived or visitors
    const activeMembers = await prisma.member.findMany({
        where: {
            tenantId,
            status: { in: ["MEMBER", "REGULAR"] },
        },
        include: {
            attendances: {
                where: {
                    event: { date: { gte: thresholdDate } },
                    status: "PRESENT",
                },
                take: 1,
            },
            followUps: {
                where: { status: "PENDING" },
                take: 1,
            }
        },
    });

    // Filter members who have NO attendance in the threshold period
    const atRisk = activeMembers.filter(m => m.attendances.length === 0);

    return atRisk.map(m => ({
        id: m.id,
        name: `${m.firstName} ${m.lastName}`,
        phone: m.phone,
        email: m.email,
        avatar: m.avatar,
        status: m.status,
        hasPendingFollowUp: m.followUps.length > 0,
        daysSinceLastSeen: thresholdWeeks * 7, // Placeholder, could be calculated precisely if needed
    }));
}

/**
 * Assigns a welfare follow-up task
 */
export async function createWelfareTask(memberId: string, type: "CALL" | "VISIT" | "MESSAGE" = "CALL") {
    const session = await auth();
    if (!session?.user?.tenantId) return { error: "Unauthorized" };

    try {
        await prisma.followUp.create({
            data: {
                memberId,
                type,
                status: "PENDING",
                notes: `Automated welfare follow-up: Member missed multiple services.`,
                scheduledFor: new Date(),
            }
        });

        revalidatePath("/admin/pastoral-care");
        revalidatePath("/admin");
        return { success: true };
    } catch (error) {
        console.error("Welfare Task Error:", error);
        return { error: "Failed to create welfare task" };
    }
}

/**
 * Fetches all active welfare follow-ups
 */
export async function getWelfareStats() {
    const session = await auth();
    if (!session?.user?.tenantId) return null;

    const tenantId = session.user.tenantId;

    const [pending, completedInLast30] = await Promise.all([
        prisma.followUp.count({
            where: {
                status: "PENDING",
                member: { tenantId }
            }
        }),
        prisma.followUp.count({
            where: {
                status: "COMPLETED",
                member: { tenantId },
                completedAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
            }
        })
    ]);

    return {
        pendingFollowUps: pending,
        resolvedRecently: completedInLast30,
        healthImpact: completedInLast30 > 0 ? "Positive" : "Stable"
    };
}
