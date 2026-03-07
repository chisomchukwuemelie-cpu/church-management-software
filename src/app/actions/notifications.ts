"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { wrapAction } from "@/lib/action-utils";

export async function getNotifications() {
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

        return await prisma.notification.findMany({
            where: { memberId: member.id },
            orderBy: { createdAt: "desc" },
            take: 20
        });
    });
}

export async function markNotificationAsRead(id: string) {
    return wrapAction(async () => {
        const session = await auth();
        if (!session?.user?.tenantId) throw new Error("Not authenticated");

        return await prisma.notification.update({
            where: { id },
            data: { read: true }
        });
    });
}

export async function createNotification(memberId: string, title: string, message: string, type: string = "GENERAL", link?: string) {
    // This is a utility for server-side code, not directly exposed to client usually
    return await prisma.notification.create({
        data: {
            memberId,
            title,
            message,
            type,
            link
        }
    });
}
