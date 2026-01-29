"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

// 1. CHANNELS
export async function getChannels(memberId: string) {
    // Logic: Fetch PUBLIC channels + Department/Homecell channels the member belongs to
    // For now, we'll just fetch ALL PUBLIC channels + simple check
    // In a real app, we'd query DepartmentMember table etc.

    // Fetch member's department and homecell IDs first (mocking for simplicity or doing a deeper query)
    const member = await prisma.member.findUnique({
        where: { id: memberId },
        include: { departmentMembers: true }
    });

    const departmentIds = member?.departmentMembers.map((dm: { departmentId: string }) => dm.departmentId) || [];
    const homeCellId = member?.homeCellId;

    const channels = await prisma.channel.findMany({
        where: {
            OR: [
                { type: "PUBLIC" },
                { type: "DEPARTMENT", targetId: { in: departmentIds } },
                { type: "HOMECELL", targetId: homeCellId || "" }
            ]
        },
        include: {
            _count: { select: { messages: true } }
        }
    });

    // MOCK: Ensure we always return these "Default" spiritual channels for the demo user
    // In a real app, these would be seeded in the DB as PUBLIC channels
    const defaultChannels = [
        { id: "chan-teens", name: "Teens Church 🌟", type: "PUBLIC", _count: { messages: 12 } },
        { id: "chan-testimony", name: "Testimonies 🙌", type: "PUBLIC", _count: { messages: 5 } },
        { id: "chan-prayer", name: "Prayer Room 🙏", type: "PUBLIC", _count: { messages: 84 } },
        { id: "chan-general", name: "General Fellowship", type: "PUBLIC", _count: { messages: 42 } },
    ];

    // Merge mock with real DB results (avoiding duplicates if they existed)
    // For this demo, we'll just prioritize showing our 'spiritual' mock channels + any real ones created
    const realChannelIds = new Set(channels.map((c: { id: string }) => c.id));
    const merged = [
        ...channels,
        ...defaultChannels.filter(dc => !realChannelIds.has(dc.id))
    ];

    return merged;
}


export async function createChannel(name: string, type: "PUBLIC" | "DEPARTMENT" | "HOMECELL", targetId: string, creatorId: string) {
    try {
        // PERMISSION CHECK
        if (type === "PUBLIC") {
            // Only Admins can create Public channels (Mock check)
            // const user = await prisma.user.findUnique({ where: { id: creatorId } });
            // if (user.role !== 'ADMIN') throw new Error("Unauthorized");
        } else if (type === "DEPARTMENT") {
            // Check if creator is a LEADER in this department
            const membership = await prisma.departmentMember.findFirst({
                where: {
                    departmentId: targetId,
                    memberId: creatorId,
                    role: "LEADER" // Must be a Leader
                }
            });
            if (!membership) {
                return { success: false, error: "Only Department Leaders can create channels." };
            }
        }

        await prisma.channel.create({
            data: { name, type, targetId }
        });
        revalidatePath("/app/community");
        return { success: true };
    } catch (e) {
        return { success: false, error: "Failed to create channel" };
    }
}

// 2. MESSAGES
export async function getMessages(channelId: string) {
    return await prisma.chatMessage.findMany({
        where: { channelId },
        include: {
            sender: {
                select: { firstName: true, lastName: true, avatar: true, id: true }
            }
        },
        orderBy: { createdAt: "asc" },
        take: 50 // Last 50 messages
    });
}

export async function postMessage(channelId: string, senderId: string, content: string) {
    try {
        await prisma.chatMessage.create({
            data: {
                channelId,
                senderId,
                content
            }
        });
        revalidatePath(`/app/community`); // In a real app with websockets, we wouldn't rely solely on revalidate
        return { success: true };
    } catch (e) {
        return { success: false, error: "Failed to send message" };
    }
}

// 3. PRAYER REQUESTS
export async function getPrayerRequests() {
    return await prisma.prayerRequest.findMany({
        orderBy: { createdAt: "desc" },
        take: 20
    });
}

export async function createPrayerRequest(content: string, isAnonymous: boolean, authorId?: string) {
    try {
        await prisma.prayerRequest.create({
            data: { content, isAnonymous, authorId }
        });
        revalidatePath("/app/prayer");
        return { success: true };
    } catch (e) {
        return { success: false, error: "Failed to post prayer request" };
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
        return { success: false, error: "Failed to pray" };
    }
}

// 4. CALLS (VOICE & VIDEO)
export async function startCall(channelId: string, initiatorId: string) {
    try {
        // END any existing active calls in this channel first (just in case)
        await prisma.call.updateMany({
            where: { channelId, status: "ACTIVE" },
            data: { status: "ENDED", endedAt: new Date() }
        });

        const call = await prisma.call.create({
            data: {
                channelId,
                initiatorId,
                status: "ACTIVE",
                type: "VIDEO"
            }
        });

        revalidatePath(`/app/community`);
        return { success: true, callId: call.id };
    } catch (e) {
        console.error("Start call error:", e);
        return { success: false, error: "Failed to start call" };
    }
}

export async function endCall(channelId: string) {
    try {
        await prisma.call.updateMany({
            where: { channelId, status: "ACTIVE" },
            data: { status: "ENDED", endedAt: new Date() }
        });
        revalidatePath(`/app/community`);
        return { success: true };
    } catch (e) {
        return { success: false, error: "Failed to end call" };
    }
}

export async function getActiveCall(channelId: string) {
    return await prisma.call.findFirst({
        where: { channelId, status: "ACTIVE" },
        include: { initiator: true }
    });
}
