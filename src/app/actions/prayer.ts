"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

import { auth } from "@/auth";

export async function getPrayerRequests() {
    try {
        const session = await auth();
        if (!session?.user?.tenantId) return [];

        const requests = await prisma.prayerRequest.findMany({
            where: { tenantId: session.user.tenantId },
            orderBy: { createdAt: 'desc' },
            take: 50
        });
        return requests;
    } catch (error) {
        return [];
    }
}

export async function createPrayerRequest(content: string, isAnonymous: boolean) {
    try {
        const session = await auth();
        if (!session?.user?.email || !session?.user?.tenantId) return { success: false };

        const member = await prisma.member.findFirst({
            where: { email: session.user.email, tenantId: session.user.tenantId }
        });

        const request = await prisma.prayerRequest.create({
            data: {
                content,
                isAnonymous,
                authorId: member?.id,
                tenantId: session.user.tenantId
            }
        });
        revalidatePath('/app/community');
        return { success: true, request };
    } catch (error) {
        return { success: false };
    }
}

export async function prayForRequest(id: string) {
    try {
        const session = await auth();
        if (!session?.user?.tenantId) return { success: false };

        await prisma.prayerRequest.update({
            where: { id, tenantId: session.user.tenantId },
            data: {
                prayedCount: { increment: 1 }
            }
        });
        revalidatePath('/app/community');
        revalidatePath('/app/prayer');
        return { success: true };
    } catch (error) {
        return { success: false };
    }
}
