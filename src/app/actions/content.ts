"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function getTodaysDevotional() {
    // Get the latest devotional
    return await prisma.devotional.findFirst({
        orderBy: { date: "desc" }
    });
}

export async function createDevotional(title: string, scripture: string, content: string, author?: string) {
    try {
        await prisma.devotional.create({
            data: { title, scripture, content, author, date: new Date() }
        });
        revalidatePath("/app");
        return { success: true };
    } catch (e) {
        return { success: false, error: "Failed to create devotional" };
    }
}

export async function getAppBanners() {
    // Fetch active banners (Announcements with scope 'BANNER' or 'GLOBAL')
    const banners = await prisma.announcement.findMany({
        where: {
            scope: { in: ["BANNER", "GLOBAL"] },
            expiresAt: { gte: new Date() } // Only active ones
        },
        orderBy: { createdAt: "desc" },
        take: 3
    });
    return banners;
}

export async function getLiveStatus() {
    // Check if there is a service happening right now
    const now = new Date();
    const activeEvent = await prisma.event.findFirst({
        where: {
            type: { in: ["SUNDAY", "MIDWEEK", "SPECIAL"] }, // Use generic types
            date: {
                gte: new Date(now.getTime() - 2 * 60 * 60 * 1000), // Started 2 hrs ago max
                lte: new Date(now.getTime() + 30 * 60 * 1000)      // Starts in 30 mins
            }
        }
    });

    return activeEvent ? { isLive: true, event: activeEvent } : { isLive: false };
}
