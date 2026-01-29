"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { auth } from "@/auth";

export async function getMedia(type?: string) {
    const session = await auth();
    if (!session) return [];
    try {
        const where: Prisma.MediaWhereInput = type ? { type } : {};
        return await prisma.media.findMany({
            where,
            orderBy: { date: "desc" }
        });
    } catch (error) {
        console.error("Failed to fetch media:", error);
        return [];
    }
}

export async function createMedia(data: {
    title: string;
    description?: string;
    type: string;
    url: string;
    thumbnail?: string;
    preacher?: string;
    series?: string;
    date: Date;
}) {
    const session = await auth();
    if (!session) return { success: false, error: "Unauthorized" };

    try {
        await prisma.media.create({
            data: {
                title: data.title,
                description: data.description,
                type: data.type,
                url: data.url,
                thumbnail: data.thumbnail,
                preacher: data.preacher,
                series: data.series,
                date: data.date
            }
        });
        revalidatePath("/media");
        return { success: true };
    } catch (error) {
        console.error("Failed to create media:", error);
        return { success: false, error: "Failed to create media" };
    }
}

export async function deleteMedia(id: string) {
    const session = await auth();
    if (!session) return { success: false, error: "Unauthorized" };

    try {
        await prisma.media.delete({
            where: { id }
        });
        revalidatePath("/media");
        return { success: true };
    } catch (error) {
        console.error("Failed to delete media:", error);
        return { success: false, error: "Failed to delete media" };
    }
}
