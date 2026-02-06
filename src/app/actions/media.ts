"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";

// Alias for compatibility if some files import 'getMedia'
export async function getMedia(filter?: { type?: string; series?: string; limit?: number }) {
    return getMediaLibrary(filter);
}

export async function getMediaLibrary(filter?: { type?: string; series?: string; limit?: number }) {
    try {
        const media = await prisma.media.findMany({
            where: {
                type: filter?.type || "SERMON",
                series: filter?.series ? { contains: filter.series } : undefined
            },
            orderBy: { date: 'desc' },
            take: filter?.limit || 20
        });
        return media;
    } catch (e) {
        console.error("Error fetching media:", e);
        return [];
    }
}

export async function createMedia(data: {
    title: string;
    type: string;
    url: string;
    thumbnail?: string;
    preacher?: string;
    date: Date;
    series?: string;
}) {
    const session = await auth();
    if (!session) return { success: false, error: "Unauthorized" };

    try {
        await prisma.media.create({
            data: {
                ...data,

            }
        });
        revalidatePath("/admin/media");
        revalidatePath("/app/sermons");
        return { success: true };
    } catch (e) {
        console.error("Create media error:", e);
        return { success: false, error: "Failed to create media" };
    }
}

export async function deleteMedia(id: string) {
    try {
        await prisma.media.delete({ where: { id } });
        revalidatePath("/admin/media");
        revalidatePath("/app/sermons");
        return { success: true };
    } catch (e) {
        return { success: false, error: "Failed to delete" };
    }
}

export async function getSeriesList() {
    try {
        const items = await prisma.media.findMany({
            where: { series: { not: null } },
            select: { series: true },
            distinct: ['series']
        });
        return items.map(i => i.series).filter(Boolean) as string[];
    } catch (e) {
        return [];
    }
}
