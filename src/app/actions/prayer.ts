"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";

export async function getPrayerRequests() {
    try {
        const requests = await prisma.prayerRequest.findMany({
            orderBy: { createdAt: "desc" },
            take: 20,

        });

        // Transform for UI: Mock author if anonymous
        return requests.map(req => ({
            ...req,
            authorName: req.isAnonymous ? "Anonymous Member" : "Church Member" // We'd link Member if schema allowed
        }));
    } catch (e) {
        return [];
    }
}

export async function createPrayerRequest(content: string, isAnonymous: boolean) {
    const session = await auth();
    // Allow guest requests? Or require login? Assuming require login for now
    // if (!session) return { success: false, error: "Must be logged in" };

    try {
        await prisma.prayerRequest.create({
            data: {
                content,
                isAnonymous,
                // authorId: ... (Connect to logged in member if we have mapping)
            }
        });
        revalidatePath("/app/prayer");
        return { success: true };
    } catch (e) {
        return { success: false, error: "Failed to submit request" };
    }
}

export async function prayForRequest(requestId: string) {
    try {
        await prisma.prayerRequest.update({
            where: { id: requestId },
            data: { prayedCount: { increment: 1 } }
        });
        revalidatePath("/app/prayer");
        return { success: true };
    } catch (e) {
        return { success: false };
    }
}
