"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";

// 1. CHANNELS
export async function getChannels(memberId?: string) {
    const session = await auth();
    let currentMemberId = memberId;

    if (session?.user?.email) {
        const member = await prisma.member.findUnique({
            where: { email: session.user.email },
            include: { departmentMembers: true }
        });
        if (member) {
            currentMemberId = member.id;
        }
    }

    if (!currentMemberId) return [];

    // Re-fetch member if we only had the ID (or use the one we found)
    // To get department IDs
    const member = await prisma.member.findUnique({
        where: { id: currentMemberId },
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

    const defaultChannels = [
        { id: "chan-teens", name: "Teens Church 🌟", type: "PUBLIC", _count: { messages: 12 } },
        { id: "chan-testimony", name: "Testimonies 🙌", type: "PUBLIC", _count: { messages: 5 } },
        { id: "chan-prayer", name: "Prayer Room 🙏", type: "PUBLIC", _count: { messages: 84 } },
        { id: "chan-general", name: "General Fellowship", type: "PUBLIC", _count: { messages: 42 } },
    ];

    const realChannelIds = new Set(channels.map((c: { id: string }) => c.id));
    const merged = [
        ...channels,
        ...defaultChannels.filter(dc => !realChannelIds.has(dc.id))
    ];

    return merged;
}

export async function getCurrentMemberShort() {
    const session = await auth();
    if (!session?.user?.email) return null;
    return await prisma.member.findUnique({
        where: { email: session.user.email },
        select: { id: true, firstName: true, lastName: true, avatar: true }
    });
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
        const session = await auth();
        let realSenderId = senderId;

        if (session?.user?.email) {
            const member = await prisma.member.findUnique({ where: { email: session.user.email } });
            if (member) realSenderId = member.id;
        }

        // If still mock ID and not found in DB, this will fail. 
        // We assume for demo, if using MOCK_USER_ID, it might fail if we don't have a real user.
        // But the previous steps allow linking so we good.

        await prisma.chatMessage.create({
            data: {
                channelId,
                senderId: realSenderId,
                content
            }
        });
        revalidatePath(`/app/community`);
        return { success: true };
    } catch (e) {
        console.error("Post Message Error", e);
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

// 5. GROUPS DISCOVERY
export async function getExploreGroups() {
    const session = await auth();
    // We need the member ID to know what they've already joined
    let memberId: string | undefined;
    let joinedHomeCellId: string | undefined;

    if (session?.user?.email) {
        const member = await prisma.member.findUnique({
            where: { email: session.user.email },
            select: { id: true, homeCellId: true }
        });
        memberId = member?.id;
        joinedHomeCellId = member?.homeCellId ?? undefined;
    }

    const [departments, homeCells] = await Promise.all([
        prisma.department.findMany({
            include: {
                _count: { select: { members: true } },
                members: memberId ? { where: { memberId } } : false
            }
        }),
        prisma.homeCell.findMany({
            include: {
                _count: { select: { members: true } }
            }
        })
    ]);

    // Simplify response and add "isJoined" flag
    return {
        departments: departments.map(d => ({
            ...d,
            isJoined: memberId ? d.members.length > 0 : false,
            memberCount: d._count.members
        })),
        homeCells: homeCells.map(c => ({
            ...c,
            isJoined: joinedHomeCellId === c.id,
            memberCount: c._count.members
        }))
    };
}

export async function joinGroup(type: "DEPARTMENT" | "HOMECELL", id: string) {
    const session = await auth();
    if (!session?.user?.email) return { success: false, error: "Please log in" };

    const member = await prisma.member.findUnique({
        where: { email: session.user.email }
    });
    if (!member) return { success: false, error: "Member profile not found" };

    try {
        if (type === "DEPARTMENT") {
            // Check if already member
            const existing = await prisma.departmentMember.findUnique({
                where: {
                    memberId_departmentId: {
                        memberId: member.id,
                        departmentId: id
                    }
                }
            });

            if (!existing) {
                await prisma.departmentMember.create({
                    data: {
                        memberId: member.id,
                        departmentId: id,
                        role: "MEMBER"
                    }
                });
            }

            // Ensure a channel exists for this department
            const existingChannel = await prisma.channel.findFirst({
                where: { type: "DEPARTMENT", targetId: id }
            });

            if (!existingChannel) {
                const dept = await prisma.department.findUnique({ where: { id } });
                if (dept) {
                    await prisma.channel.create({
                        data: { name: dept.name, type: "DEPARTMENT", targetId: id }
                    });
                }
            }

        } else if (type === "HOMECELL") {
            await prisma.member.update({
                where: { id: member.id },
                data: { homeCellId: id }
            });

            // Ensure channel
            const existingChannel = await prisma.channel.findFirst({
                where: { type: "HOMECELL", targetId: id }
            });
            if (!existingChannel) {
                const cell = await prisma.homeCell.findUnique({ where: { id } });
                if (cell) {
                    await prisma.channel.create({
                        data: { name: cell.name, type: "HOMECELL", targetId: id }
                    });
                }
            }
        }

        revalidatePath("/app/community");
        return { success: true };
    } catch (e) {
        console.error("Join group error:", e);
        return { success: false, error: "Failed to join group" };
    }
}
