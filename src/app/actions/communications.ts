"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

// --- Admin & Infrastructure Actions ---

export async function getCommunicationTemplates() {
    const session = await auth();
    if (!session?.user?.tenantId) return [];

    return await prisma.communicationTemplate.findMany({
        where: { tenantId: session.user.tenantId },
        orderBy: { updatedAt: "desc" }
    });
}

export async function createCommunicationTemplate(data: {
    name: string;
    subject?: string;
    body: string;
    type: "EMAIL" | "SMS";
    category: string;
}) {
    const session = await auth();
    if (!session?.user?.tenantId) throw new Error("Unauthorized");

    return await prisma.communicationTemplate.create({
        data: {
            ...data,
            tenantId: session.user.tenantId
        }
    });
}

export async function getAutoTriggers() {
    const session = await auth();
    if (!session?.user?.tenantId) return [];

    return await prisma.autoTrigger.findMany({
        where: { tenantId: session.user.tenantId },
        include: { template: true },
        orderBy: { createdAt: "desc" }
    });
}

export async function createAutoTrigger(data: {
    name: string;
    event: string;
    delayHours: number;
    templateId: string;
}) {
    const session = await auth();
    if (!session?.user?.tenantId) throw new Error("Unauthorized");

    return await prisma.autoTrigger.create({
        data: {
            ...data,
            tenantId: session.user.tenantId
        }
    });
}

export async function deleteAutoTrigger(id: string) {
    const session = await auth();
    if (!session?.user?.tenantId) throw new Error("Unauthorized");

    return await prisma.autoTrigger.delete({
        where: { id, tenantId: session.user.tenantId }
    });
}

export async function getCommunicationLogs() {
    const session = await auth();
    if (!session?.user?.tenantId) return [];

    return await prisma.communicationRecord.findMany({
        where: { tenantId: session.user.tenantId },
        include: { member: true, template: true },
        orderBy: { createdAt: "desc" },
        take: 50
    });
}

export async function getCommunicationRecipients() {
    const session = await auth();
    if (!session?.user?.tenantId) return { members: [], stats: {} };

    const members = await prisma.member.findMany({
        where: { tenantId: session.user.tenantId },
        select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            phone: true,
            status: true,
            title: true,
            isVIP: true,
            departmentMembers: {
                include: { department: true }
            }
        }
    });

    // Calculate stats for UI filters
    const stats = {
        total: members.length,
        visitors: members.filter(m => m.status === 'VISITOR').length,
        members: members.filter(m => m.status === 'MEMBER').length,
        leaders: members.filter(m => m.isVIP || m.title?.toLowerCase().includes('pastor') || m.title?.toLowerCase().includes('minister')).length,
        departments: Array.from(new Set(members.flatMap(m => m.departmentMembers.map(dm => dm.department.name)))).length
    };

    return { members, stats };
}

export async function sendBulkMessage(data: {
    recipientIds: string[];
    manualDestinations?: string[];
    type: "EMAIL" | "SMS";
    templateId?: string;
    body: string;
    subject?: string;
}) {
    const session = await auth();
    if (!session?.user?.tenantId) throw new Error("Unauthorized");

    const recipients = await prisma.member.findMany({
        where: {
            id: { in: data.recipientIds },
            tenantId: session.user.tenantId
        }
    });

    if (data.type === "SMS") {
        const { checkFeatureLimit } = await import("@/lib/billing-limits");
        // Each recipient counts as 1 SMS (ignoring segment lengths for MVP)
        const totalAttempting = recipients.length + (data.manualDestinations?.length || 0);
        const { allowed, limit, current } = await checkFeatureLimit(session.user.tenantId, "SMS_COUNT", totalAttempting);

        if (!allowed) {
            return { 
                success: false, 
                error: `Limit Exceeded: Your plan permits ${limit} SMS/month. You have ${Math.max(0, limit - current)} remaining, but are trying to send ${totalAttempting}.` 
            };
        }
    }

    const results = [];

    // 1. Process Database Recipients
    for (const member of recipients) {
        const destination = data.type === "EMAIL" ? member.email : member.phone;
        if (!destination) continue;

        const record = await prisma.communicationRecord.create({
            data: {
                type: data.type,
                recipient: destination,
                memberId: member.id,
                templateId: data.templateId,
                tenantId: session.user.tenantId,
                status: "SENT",
            }
        });
        results.push(record);
    }

    // 2. Process Manual Destinations (e.g. for one-off visitors)
    if (data.manualDestinations && data.manualDestinations.length > 0) {
        for (const dest of data.manualDestinations) {
            if (!dest.trim()) continue;
            const record = await prisma.communicationRecord.create({
                data: {
                    type: data.type,
                    recipient: dest.trim(),
                    tenantId: session.user.tenantId,
                    status: "SENT",
                }
            });
            results.push(record);
        }
    }

    return { success: true, sentCount: results.length };
}

export async function sendBroadcast(data: {
    type: "EMAIL" | "SMS";
    recipients: string;
    message: string;
    subject?: string;
}) {
    const session = await auth();
    if (!session?.user?.tenantId) throw new Error("Unauthorized");

    let recipientIds: string[] = [];

    if (data.recipients === "ALL") {
        const members = await prisma.member.findMany({ where: { tenantId: session.user.tenantId } });
        recipientIds = members.map(m => m.id);
    } else if (data.recipients === "VISITORS") {
        const members = await prisma.member.findMany({ where: { tenantId: session.user.tenantId, status: "VISITOR" } });
        recipientIds = members.map(m => m.id);
    } else if (data.recipients === "YOUTH") {
        const members = await prisma.member.findMany({
            where: {
                tenantId: session.user.tenantId,
                dob: {
                    lte: new Date(new Date().getFullYear() - 13, 11, 31),
                    gte: new Date(new Date().getFullYear() - 18, 0, 1)
                }
            }
        });
        recipientIds = members.map(m => m.id);
    }

    return await sendBulkMessage({
        recipientIds,
        type: data.type,
        body: data.message,
        subject: data.subject
    });
}

export async function updateProviderSettings(data: any) {
    const session = await auth();
    if (!session?.user?.tenantId) throw new Error("Unauthorized");

    return await prisma.settings.upsert({
        where: { tenantId: session.user.tenantId },
        update: data,
        create: {
            ...data,
            tenantId: session.user.tenantId
        }
    });
}

export async function getProviderSettings() {
    const session = await auth();
    if (!session?.user?.tenantId) return null;

    return await prisma.settings.findUnique({
        where: { tenantId: session.user.tenantId }
    });
}

export async function getTenantUsage() {
    const session = await auth();
    if (!session?.user?.tenantId) return { smsLimit: 0, usedSms: 0 };

    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const usedSms = await prisma.communicationRecord.count({
        where: {
            tenantId: session.user.tenantId,
            type: "SMS",
            createdAt: { gte: startOfMonth }
        }
    });

    // Default SMS limit — can be overridden per plan in settings
    const settings = await prisma.settings.findUnique({
        where: { tenantId: session.user.tenantId }
    });

    const smsLimit = (settings as any)?.smsLimit || 500;

    return { smsLimit, usedSms };
}

export async function getSmsBalance() {
    const usage = await getTenantUsage();
    return Math.max(0, usage.smsLimit - usage.usedSms);
}

// --- SMS Templates ---

export async function getSmsTemplates() {
    const session = await auth();
    if (!session?.user?.tenantId) return [];

    return await prisma.smsTemplate.findMany({
        where: { tenantId: session.user.tenantId },
        orderBy: { createdAt: "desc" }
    });
}

export async function createSmsTemplate(data: { name: string; category: string; body: string }) {
    const session = await auth();
    if (!session?.user?.tenantId) throw new Error("Unauthorized");

    await prisma.smsTemplate.create({
        data: {
            ...data,
            tenantId: session.user.tenantId
        }
    });
    return { success: true };
}

export async function updateSmsTemplate(id: string, data: { name: string; category: string; body: string }) {
    const session = await auth();
    if (!session?.user?.tenantId) throw new Error("Unauthorized");

    await prisma.smsTemplate.update({
        where: { id, tenantId: session.user.tenantId },
        data
    });
    return { success: true };
}

export async function deleteSmsTemplate(id: string) {
    const session = await auth();
    if (!session?.user?.tenantId) throw new Error("Unauthorized");

    await prisma.smsTemplate.delete({
        where: { id, tenantId: session.user.tenantId }
    });
    return { success: true };
}

// --- Announcements ---

export async function getAnnouncements() {
    const session = await auth();
    if (!session?.user?.tenantId) return [];

    return await prisma.announcement.findMany({
        where: { tenantId: session.user.tenantId },
        orderBy: { createdAt: "desc" }
    });
}

export async function createAnnouncement(data: {
    title: string;
    content: string;
    scope: string;
    expiresAt?: Date;
}) {
    const session = await auth();
    if (!session?.user?.tenantId) throw new Error("Unauthorized");

    await prisma.announcement.create({
        data: {
            ...data,
            tenantId: session.user.tenantId,
            authorId: session.user.id
        }
    });
    return { success: true };
}

export async function deleteAnnouncement(id: string) {
    const session = await auth();
    if (!session?.user?.tenantId) throw new Error("Unauthorized");

    await prisma.announcement.delete({
        where: { id, tenantId: session.user.tenantId }
    });
    return { success: true };
}

// --- Feedback ---

export async function getFeedback(status?: string) {
    const session = await auth();
    if (!session?.user?.tenantId) return [];

    const whereClause: any = { tenantId: session.user.tenantId };
    if (status && status !== "ALL") {
        whereClause.status = status;
    }

    return await prisma.feedback.findMany({
        where: whereClause,
        include: { member: true },
        orderBy: { createdAt: "desc" }
    });
}

export async function updateFeedbackStatus(id: string, status: string) {
    const session = await auth();
    if (!session?.user?.tenantId) throw new Error("Unauthorized");

    await prisma.feedback.update({
        where: { id, tenantId: session.user.tenantId },
        data: { status }
    });
    return { success: true };
}

export async function getChannels() {
    const session = await auth();
    if (!session?.user?.tenantId) return [];

    return await prisma.channel.findMany({
        where: { tenantId: session.user.tenantId },
        orderBy: { updatedAt: "desc" }
    });
}

export async function getMessages(channelId: string) {
    return await prisma.chatMessage.findMany({
        where: { channelId },
        include: { sender: true },
        orderBy: { createdAt: "asc" }
    });
}

export async function sendMessage(channelId: string, content: string) {
    const session = await auth();
    if (!session?.user?.id || !session?.user?.tenantId) throw new Error("Unauthorized");

    // In a real app, we need to map the User to a Member record
    // For now, we'll try to find a member with the same email
    const member = await prisma.member.findUnique({
        where: { email: session.user.email || "" }
    });

    if (!member) throw new Error("Member profile not found for current user");

    return await prisma.chatMessage.create({
        data: {
            content,
            channelId,
            senderId: member.id
        }
    });
}

export async function initiateCall(channelId: string, type: "AUDIO" | "VIDEO") {
    const session = await auth();
    if (!session?.user?.email) throw new Error("Unauthorized");

    const member = await prisma.member.findUnique({
        where: { email: session.user.email }
    });

    if (!member) throw new Error("Member profile not found");

    return await prisma.call.create({
        data: {
            channelId,
            type,
            initiatorId: member.id,
            status: "ACTIVE"
        }
    });
}

// --- Legacy & Internal Logic ---

export async function processTrigger(event: string, memberId: string, tenantId: string) {
    const triggers = await prisma.autoTrigger.findMany({
        where: { event, tenantId, isActive: true },
        include: { template: true }
    });

    const member = await prisma.member.findUnique({ where: { id: memberId } });
    if (!member) return;

    for (const trigger of triggers) {
        if (trigger.delayHours === 0) {
            await sendCommunication({
                memberId: member.id,
                templateId: trigger.templateId,
                type: trigger.template.type as "EMAIL" | "SMS",
                recipient: trigger.template.type === "EMAIL" ? (member.email || "") : (member.phone || ""),
                tenantId,
                body: trigger.template.body,
                subject: trigger.template.subject || undefined
            });
        }
    }
}

async function sendCommunication(data: {
    memberId: string;
    templateId: string;
    type: "EMAIL" | "SMS";
    recipient: string;
    tenantId: string;
    body: string;
    subject?: string;
}) {
    if (!data.recipient) return;

    let dispatchStatus: "SENT" | "FAILED" = "SENT";
    let dispatchError: string | null = null;

    // Dispatch real SMS via Termii
    if (data.type === "SMS") {
        try {
            const { TermiiProvider } = await import("@/lib/sms/termii");
            const settings = await prisma.settings.findUnique({ where: { tenantId: data.tenantId } });
            const termii = new TermiiProvider(
                (settings as any)?.termiiApiKey || process.env.TERMII_API_KEY,
                (settings as any)?.termiiSenderId || process.env.TERMII_SENDER_ID
            );
            const result = await termii.send({ to: data.recipient, message: data.body });
            if (!result.success) {
                dispatchStatus = "FAILED";
                dispatchError = result.error || "Termii dispatch failed";
            }
        } catch (err: any) {
            dispatchStatus = "FAILED";
            dispatchError = err.message || "SMS dispatch error";
            console.error("SMS dispatch error:", err);
        }
    }

    return await prisma.communicationRecord.create({
        data: {
            type: data.type,
            recipient: data.recipient,
            memberId: data.memberId,
            templateId: data.templateId,
            tenantId: data.tenantId,
            status: dispatchStatus,
            error: dispatchError
        }
    });
}
