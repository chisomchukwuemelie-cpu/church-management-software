"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";

export async function saveAutoTrigger(data: { name: string, event: string, templateId: string, isActive: boolean }) {
    const session = await auth();
    const tenantId = session?.user?.tenantId;

    if (!tenantId) return { success: false, error: "Unauthorized" };

    try {
        const trigger = await prisma.autoTrigger.create({
            data: {
                name: data.name,
                event: data.event,
                templateId: data.templateId,
                isActive: data.isActive,
                tenantId: tenantId
            }
        });
        
        revalidatePath("/admin/communications/automations");
        return { success: true, data: trigger };
    } catch (error: any) {
        return { success: false, error: error.message };
    }
}

export async function toggleAutoTrigger(id: string, isActive: boolean) {
    const session = await auth();
    if (!session?.user?.tenantId) return { success: false, error: "Unauthorized" };

    try {
        await prisma.autoTrigger.update({
            where: { id: id, tenantId: session.user.tenantId },
            data: { isActive }
        });

        revalidatePath("/admin/communications/automations");
        return { success: true };
    } catch (error: any) {
        return { success: false, error: error.message };
    }
}
