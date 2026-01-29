"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";

export async function getResources() {
    const session = await auth();
    if (!session) return [];
    try {
        return await prisma.resource.findMany({
            orderBy: { createdAt: "desc" }
        });
    } catch (error) {
        console.error("Failed to fetch resources:", error);
        return [];
    }
}

export async function createResource(data: {
    title: string;
    author: string;
    type: string;
    description?: string;
    coverUrl?: string;
    purchaseUrl?: string;
    isFree: boolean;
}) {
    const session = await auth();
    if (!session) return { success: false, error: "Unauthorized" };

    try {
        await prisma.resource.create({
            data
        });
        revalidatePath("/admin/resources");
        return { success: true };
    } catch (error) {
        console.error("Failed to create resource:", error);
        return { success: false, error: "Failed to add resource" };
    }
}

export async function deleteResource(id: string) {
    const session = await auth();
    if (!session) return { success: false, error: "Unauthorized" };

    try {
        await prisma.resource.delete({
            where: { id }
        });
        revalidatePath("/admin/resources");
        return { success: true };
    } catch (error) {
        return { success: false, error: "Failed to delete resource" };
    }
}
