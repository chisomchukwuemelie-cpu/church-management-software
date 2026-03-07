"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { wrapAction } from "@/lib/action-utils";

export async function getReadingPlans() {
    return wrapAction(async () => {
        const session = await auth();
        if (!session?.user?.tenantId) throw new Error("Not authenticated");

        return await prisma.bibleReadingPlan.findMany({
            where: { tenantId: session.user.tenantId },
            include: {
                _count: {
                    select: { progress: true }
                }
            }
        });
    });
}

export async function getMemberReadingProgress() {
    return wrapAction(async () => {
        const session = await auth();
        if (!session?.user?.email || !session?.user?.tenantId) throw new Error("Not authenticated");

        const member = await prisma.member.findFirst({
            where: {
                email: session.user.email,
                tenantId: session.user.tenantId
            }
        });

        if (!member) throw new Error("Member not found");

        return await prisma.memberReadingPlanProgress.findMany({
            where: { memberId: member.id },
            include: {
                plan: true
            }
        });
    });
}

export async function joinReadingPlan(planId: string) {
    return wrapAction(async () => {
        const session = await auth();
        if (!session?.user?.email || !session?.user?.tenantId) throw new Error("Not authenticated");

        const member = await prisma.member.findFirst({
            where: {
                email: session.user.email,
                tenantId: session.user.tenantId
            }
        });

        if (!member) throw new Error("Member not found");

        return await prisma.memberReadingPlanProgress.upsert({
            where: {
                memberId_planId: {
                    memberId: member.id,
                    planId: planId
                }
            },
            create: {
                memberId: member.id,
                planId: planId,
                completedDays: [],
                currentDay: 1
            },
            update: {} // Do nothing if already joined
        });
    });
}

export async function markDayComplete(planId: string, day: number) {
    return wrapAction(async () => {
        const session = await auth();
        if (!session?.user?.email || !session?.user?.tenantId) throw new Error("Not authenticated");

        const member = await prisma.member.findFirst({
            where: {
                email: session.user.email,
                tenantId: session.user.tenantId
            }
        });

        if (!member) throw new Error("Member not found");

        const progress = await prisma.memberReadingPlanProgress.findUnique({
            where: {
                memberId_planId: {
                    memberId: member.id,
                    planId: planId
                }
            }
        });

        if (!progress) throw new Error("Not enrolled in this plan");

        const completedDays = new Set(progress.completedDays);
        completedDays.add(day);

        // Calculate next current day (simplified: just next sequential if completing current)
        let nextDay = progress.currentDay;
        if (day === progress.currentDay) {
            nextDay = progress.currentDay + 1;
        }

        return await prisma.memberReadingPlanProgress.update({
            where: { id: progress.id },
            data: {
                completedDays: Array.from(completedDays),
                currentDay: nextDay
            }
        });
    });
}
