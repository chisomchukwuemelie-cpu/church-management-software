"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";

export type SendMessageResult = {
    success: boolean;
    error?: string;
    count?: number;
};

export async function sendBroadcast(
    recipientType: string,
    body: string,
    recipientFilter?: string
): Promise<SendMessageResult> {
    try {
        const session = await auth();
        if (!session) return { success: false, error: "Unauthorized" };

        console.log(`[SMS Engine] Starting broadcast: ${recipientType} ${recipientFilter ? `(${recipientFilter})` : ''}`);

        // 1. Calculate Recipient Count
        let count = 0;
        let memberIds: string[] = [];

        if (recipientType === "ALL") {
            count = await prisma.member.count();
            // In a real app, we'd fetch batches of phone numbers here
        } else if (recipientType === "DEPARTMENT" && recipientFilter) {
            count = await prisma.departmentMember.count({
                where: { departmentId: recipientFilter }
            });
        } else if (recipientType === "VISITORS") {
            // Count visitors from last 30 days
            const thirtyDaysAgo = new Date();
            thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
            count = await prisma.member.count({
                where: {
                    status: "VISITOR",
                    joinedAt: { gte: thirtyDaysAgo }
                }
            });
        }

        console.log(`[SMS Engine] Target audience size: ${count}`);

        // 2. Simulate Sending Delay (Mocking Twilio/SMTP)
        // Simulate ~100ms per 10 messages
        const delay = Math.min((count / 10) * 100, 3000); // Cap at 3s for UX
        await new Promise(resolve => setTimeout(resolve, delay));

        // 3. Log to Database
        await prisma.message.create({
            data: {
                recipientType,
                recipientFilter: recipientFilter || null,
                recipientCount: count,
                body,
                status: "SENT",
                sentAt: new Date(),
            }
        });

        /* 
        // --- REAL IMPLEMENTATION (Twilio Example) ---
        // 1. Install Twilio: npm install twilio
        // 2. Add to .env: TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_PHONE_NUMBER
        
        const client = require('twilio')(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
        
        // Batch send (Twilio recommends messaging services for bulk, but loop works for small batch)
        for (const phone of memberPhoneNumbers) {
             await client.messages.create({
                 body: body,
                 from: process.env.TWILIO_PHONE_NUMBER,
                 to: phone
             });
        }
        */

        console.log(`[SMS Engine] Broadcast complete.`);
        revalidatePath("/sms");
        return { success: true, count };

    } catch (e) {
        console.error("Failed to send broadcast:", e);
        return { success: false, error: "Failed to process broadcast." };
    }
}

// --- ANNOUNCEMENTS ---

export async function createAnnouncement(data: {
    title: string;
    content: string;
    scope: string;
    expiresAt?: Date;
    authorId?: string;
}) {
    const session = await auth();
    if (!session) return { success: false, error: "Unauthorized" };

    try {
        await prisma.announcement.create({
            data: {
                title: data.title,
                content: data.content,
                scope: data.scope,
                expiresAt: data.expiresAt,
                authorId: data.authorId
            }
        });
        revalidatePath("/admin/communications");
        revalidatePath("/app"); // Refresh user app
        return { success: true };
    } catch (e) {
        return { success: false, error: "Failed to create announcement" };
    }
}

export async function getAnnouncements() {
    // Announcements might be public? Assuming secure for now as it's an admin action usually, 
    // but if used in APP, users are logged in.
    const session = await auth();
    if (!session) return [];

    return await prisma.announcement.findMany({
        where: {
            expiresAt: {
                gte: new Date() // Only active announcements
            }
        },
        orderBy: { createdAt: "desc" }
    });
}

// --- FEEDBACK ---

export async function submitFeedback(data: {
    content: string;
    category: string;
    isAnonymous: boolean;
    memberId?: string;
}) {
    const session = await auth();
    if (!session) return { success: false, error: "Unauthorized" };

    try {
        await prisma.feedback.create({
            data: {
                content: data.content,
                category: data.category,
                isAnonymous: data.isAnonymous,
                memberId: data.memberId
            }
        });
        return { success: true };
    } catch (e) {
        return { success: false, error: "Failed to submit feedback" };
    }
}

export async function getFeedback(status = "PENDING") {
    const session = await auth();
    if (!session) throw new Error("Unauthorized");

    return await prisma.feedback.findMany({
        where: { status },
        include: {
            member: {
                select: { firstName: true, lastName: true, avatar: true }
            }
        },
        orderBy: { createdAt: "desc" }
    });
}

export async function updateFeedbackStatus(id: string, status: string) {
    const session = await auth();
    if (!session) return { success: false, error: "Unauthorized" };

    try {
        await prisma.feedback.update({
            where: { id },
            data: { status }
        });
        revalidatePath("/admin/communications");
        return { success: true };
    } catch (e) {
        return { success: false, error: "Failed to update feedback status" };
    }
}
