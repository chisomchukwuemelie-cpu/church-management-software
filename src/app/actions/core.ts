"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";

export async function getTenantSettings() {
    const session = await auth();
    if (!session?.user?.tenantId) return null;

    return await prisma.settings.findUnique({
        where: { tenantId: session.user.tenantId }
    });
}

export async function updateCurrency(currency: string) {
    const session = await auth();
    if (!session?.user?.tenantId) return { success: false, error: "Unauthorized" };

    try {
        await prisma.settings.upsert({
            where: { tenantId: session.user.tenantId },
            update: { currency },
            create: {
                tenantId: session.user.tenantId,
                currency
            }
        });
        revalidatePath("/admin/settings");
        revalidatePath("/admin/reports");
        return { success: true };
    } catch (error) {
        console.error("Failed to update currency:", error);
        return { success: false, error: "Failed to update currency" };
    }
}
