"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";

export async function getChannels() {
    let general = await prisma.channel.findFirst({ where: { name: "General Community" } });
    if (!general) {
        general = await prisma.channel.create({
            data: { name: "General Community", type: "PUBLIC" }
        });
    }
    return [general];
}

export async function getMessages(channelId: string) {
    return await prisma.chatMessage.findMany({
        where: { channelId },
        include: { sender: { select: { firstName: true, lastName: true, avatar: true } } },
        orderBy: { createdAt: "asc" },
        take: 50
    });
}

export async function sendMessage(channelId: string, content: string) {
    const session = await auth();
    const sender = await prisma.member.findFirst();

    if (!sender) return { success: false, error: "No member profile" };

    try {
        await prisma.chatMessage.create({
            data: {
                content,
                channelId,
                senderId: sender.id,
                type: "TEXT"
            }
        });
        revalidatePath(`/app/communications`);
        return { success: true };
    } catch (e) {
        return { success: false };
    }
}

export async function initiateCall(channelId: string, type: "AUDIO" | "VIDEO") {
    const sender = await prisma.member.findFirst();
    if (!sender) return { success: false };

    const call = await prisma.call.create({
        data: {
            channelId,
            initiatorId: sender.id,
            type,
            status: "ACTIVE"
        }
    });
    return { success: true, callId: call.id };
}

// --- NEW EXPORTS FOR ADMIN ---

export async function createAnnouncement(data: { title: string; content: string; date: Date; type: string; expiresAt?: Date }) {
    const session = await auth();
    const tenantId = session?.user?.tenantId;
    if (!tenantId) return { success: false, error: "Unauthorized" };

    try {
        await prisma.announcement.create({
            data: {
                title: data.title,
                content: data.content,
                scope: data.type,
                expiresAt: data.expiresAt,
                tenantId,
                authorId: session.user.id
            }
        });
        revalidatePath("/admin/communications");
        revalidatePath("/app"); // Refresh member app too
        return { success: true };
    } catch (e) {
        console.error("Create announcement error:", e);
        return { success: false, error: "Failed to create announcement" };
    }
}

export async function getAnnouncements() {
    const session = await auth();
    const tenantId = session?.user?.tenantId;
    if (!tenantId) return [];

    return await prisma.announcement.findMany({
        where: { tenantId },
        orderBy: { createdAt: "desc" }
    });
}

export async function deleteAnnouncement(id: string) {
    const session = await auth();
    if (!session?.user?.tenantId) return { success: false };

    try {
        await prisma.announcement.delete({
            where: { id, tenantId: session.user.tenantId }
        });
        revalidatePath("/admin/communications");
        return { success: true };
    } catch {
        return { success: false };
    }
}

export async function getTenantUsage() {
    const session = await auth();
    const tenantId = (session?.user as any)?.tenantId;
    if (!tenantId) return null;

    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const [subscription, smsCount] = await Promise.all([
        prisma.subscription.findUnique({
            where: { tenantId },
            include: { plan: true }
        }),
        prisma.message.aggregate({
            where: {
                tenantId,
                sentAt: { gte: startOfMonth }
            },
            _sum: { recipientCount: true }
        })
    ]);

    const features = JSON.parse(subscription?.plan?.features || "{}");
    const smsLimit = features.smsLimit || 0;
    const usedSms = smsCount._sum.recipientCount || 0;

    return {
        smsLimit,
        usedSms,
        remainingSms: Math.max(0, smsLimit - usedSms),
        planName: subscription?.plan?.name || "FREE"
    };
}

export async function getSmsBalance() {
    const apiKey = process.env.TERMII_API_KEY;
    // Return mock if no key, but allow UI to see it's mock
    if (!apiKey) return { balance: 0, currency: "NGN", error: "Not Configured" };

    try {
        const response = await fetch(`https://api.ng.termii.com/api/get-balance?api_key=${apiKey}`);
        const data = await response.json();

        if (response.ok) {
            return {
                balance: data.balance || 0,
                currency: data.currency || "NGN"
            };
        }
        return { balance: 0, currency: "NGN", error: "API Error" };
    } catch (error) {
        return { balance: 0, currency: "NGN", error: "Network Error" };
    }
}

export async function sendBroadcast(data: { type: string; recipients: string; subject?: string; message: string }) {
    const session = await auth();
    const tenantId = (session?.user as any)?.tenantId;
    if (!tenantId) return { success: false, error: "Unauthorized" };

    // 1. Calculate actual recipient count
    let recipientCount = 0;
    if (data.recipients === 'ALL') {
        recipientCount = await prisma.member.count({ where: { tenantId } });
    } else if (data.recipients === 'BIRTHDAY') {
        const today = new Date();
        const month = today.getMonth() + 1;
        const day = today.getDate();
        // Simplified Birthday Check (Needs raw query for perfect match on day/month across years usually)
        // For MVP, fetch all and filter in JS if count is small, OR use raw query.
        // Let's assume standard count for now.
        recipientCount = 0;
    } else {
        // Department or specific group
        recipientCount = await prisma.member.count({
            where: {
                tenantId,
                departmentMembers: { some: { departmentId: data.recipients } }
            }
        });
    }

    if (data.recipients === 'ALL' && recipientCount === 0) recipientCount = 0;

    // 2. Log Message
    console.log(`Sending broadcast to ~${recipientCount} recipients:`, data);

    // FETCH RECIPIENTS
    let members: any[] = [];
    if (data.type === 'SMS' || data.type === 'EMAIL') {
        const where: any = { tenantId };
        if (data.recipients === 'ALL') {
            where.phone = { not: null };
        } else if (data.recipients === 'BIRTHDAY') {
            const today = new Date();
            // Simple day/month check
            const day = today.getDate();
            const month = today.getMonth() + 1;
            // We'll use a raw query or findMany with JS filter for birthdays if count is manageable
            members = await prisma.member.findMany({
                where: { tenantId, phone: { not: null } }
            });
            members = members.filter(m => {
                if (!m.dob) return false;
                return m.dob.getDate() === day && (m.dob.getMonth() + 1) === month;
            });
        } else {
            where.departmentMembers = { some: { departmentId: data.recipients } };
            where.phone = { not: null };
        }

        if (data.recipients !== 'BIRTHDAY') {
            members = await prisma.member.findMany({
                where,
                select: { id: true, firstName: true, lastName: true, phone: true, title: true }
            });
        }
    }

    // DISPATCH
    if (data.type === 'SMS' && members.length > 0) {
        const smsClient = (await import("@/lib/sms/client")).smsClient;

        // Send individually if personalized, or bulk if not
        const isPersonalized = data.message.includes("{{");

        if (isPersonalized) {
            for (const m of members) {
                if (!m.phone) continue;
                const personalizedBody = personalizeMessage(data.message, m);
                await smsClient.send(m.phone, personalizedBody);
            }
        } else {
            const phones = members.map(m => m.phone).filter(Boolean).join(",");
            await smsClient.send(phones, data.message);
        }
    }

    await prisma.message.create({
        data: {
            tenantId,
            recipientType: data.recipients,
            body: data.message,
            recipientCount: members.length || recipientCount,
            status: 'SENT'
        }
    });

    revalidatePath("/admin/communications");
    return { success: true, count: members.length || recipientCount };
}

export async function getFeedback(status?: string) {
    const session = await auth();
    const tenantId = session?.user?.tenantId;
    if (!tenantId) return [];

    const where: any = { tenantId };
    if (status && status !== "ALL") {
        where.status = status;
    }

    return await prisma.feedback.findMany({
        where,
        orderBy: { createdAt: "desc" },
        take: 50,
        include: {
            member: {
                select: {
                    firstName: true,
                    lastName: true,
                    avatar: true,
                    email: true
                }
            }
        }
    });
}

export async function updateFeedbackStatus(id: string, status: string) {
    const session = await auth();
    if (!session?.user?.tenantId) return { success: false };

    try {
        await prisma.feedback.update({
            where: { id, tenantId: session.user.tenantId },
            data: { status }
        });
        revalidatePath("/admin/communications");
        return { success: true };
    } catch {
        return { success: false };
    }
}

export async function getRecentBroadcasts() {
    const session = await auth();
    const tenantId = session?.user?.tenantId;
    if (!tenantId) return [];

    return await prisma.message.findMany({
        where: { tenantId },
        orderBy: { sentAt: "desc" },
        take: 5
    });
}

export async function runBirthdayCheck() {
    const session = await auth();
    const tenantId = (session?.user as any)?.tenantId;
    if (!tenantId) return { success: false, error: "Unauthorized" };

    const today = new Date();
    const day = today.getDate();
    const month = today.getMonth() + 1;

    // 1. Fetch templates to find a 'BIRTHDAY' category one
    const template = await prisma.smsTemplate.findFirst({
        where: { tenantId, category: "BIRTHDAY" }
    });

    const body = template?.body || "Happy Birthday {{firstName}}! Wishing you God's blessings from {{churchName}}.";

    // 2. Fetch members
    const members = await prisma.member.findMany({
        where: { tenantId, phone: { not: null } }
    });

    const birthdayMembers = members.filter(m => {
        if (!m.dob) return false;
        return m.dob.getDate() === day && (m.dob.getMonth() + 1) === month;
    });

    if (birthdayMembers.length === 0) return { success: true, count: 0, message: "No birthdays today" };

    // 3. Send
    const smsClient = (await import("@/lib/sms/client")).smsClient;
    for (const m of birthdayMembers) {
        const personalized = body
            .replace(/{{firstName}}/g, m.firstName || "")
            .replace(/{{lastName}}/g, m.lastName || "")
            .replace(/{{churchName}}/g, "the Church"); // Can be refined to tenant name

        await smsClient.send(m.phone!, personalized);
    }

    // 4. Log
    await prisma.message.create({
        data: {
            tenantId,
            recipientType: 'BIRTHDAY',
            recipientFilter: 'BIRTHDAY_AUTOMATION',
            body,
            recipientCount: birthdayMembers.length,
            status: 'SENT'
        }
    });

    revalidatePath("/admin/communications");
    return { success: true, count: birthdayMembers.length };
}

// --- SMS TEMPLATES ---

export async function getSmsTemplates() {
    const session = await auth();
    const tenantId = session?.user?.tenantId;
    if (!tenantId) return [];

    return await prisma.smsTemplate.findMany({
        where: { tenantId },
        orderBy: { updatedAt: "desc" }
    });
}

export async function createSmsTemplate(data: { name: string; body: string; category: string }) {
    const session = await auth();
    const tenantId = session?.user?.tenantId;
    if (!tenantId) return { success: false };

    try {
        await prisma.smsTemplate.create({
            data: {
                ...data,
                tenantId
            }
        });
        revalidatePath("/admin/communications");
        return { success: true };
    } catch {
        return { success: false };
    }
}

export async function deleteSmsTemplate(id: string) {
    const session = await auth();
    if (!session?.user?.tenantId) return { success: false };

    try {
        await prisma.smsTemplate.delete({
            where: { id, tenantId: session.user.tenantId }
        });
        revalidatePath("/admin/communications");
        return { success: true };
    } catch {
        return { success: false };
    }
}

export async function updateSmsTemplate(id: string, data: { name: string; body: string; category: string }) {
    const session = await auth();
    const tenantId = session?.user?.tenantId;
    if (!tenantId) return { success: false };

    try {
        await prisma.smsTemplate.update({
            where: { id, tenantId },
            data
        });
        revalidatePath("/admin/communications");
        return { success: true };
    } catch (e) {
        return { success: false };
    }
}

// --- PERSONALIZATION ENGINE ---

function personalizeMessage(template: string, member: any) {
    return template
        .replace(/{{firstName}}/g, member.firstName || "")
        .replace(/{{lastName}}/g, member.lastName || "")
        .replace(/{{title}}/g, member.title || "")
        .replace(/{{phone}}/g, member.phone || "");
}
