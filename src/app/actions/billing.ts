
'use server';

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function getSubscription() {
    const session = await auth();
    const tenantId = (session?.user as any)?.tenantId;

    if (!tenantId) return null;

    try {
        const subscription = await prisma.subscription.findUnique({
            where: { tenantId },
            include: {
                plan: true,
            }
        });

        return subscription;
    } catch (error) {
        console.error('Error fetching subscription:', error);
        return null;
    }
}
