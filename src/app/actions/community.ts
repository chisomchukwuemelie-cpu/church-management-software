"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";

// 1. CHANNELS
export async function getChannels(memberId?: string) {
    const session = await auth();
    let currentMemberId = memberId;

    if (!session?.user?.email || !session?.user?.tenantId) {
        if (!currentMemberId) return [];
    } else {
        const member = await prisma.member.findUnique({
            where: {
                email: session.user.email,
                tenantId: session.user.tenantId
            },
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

    if (!session?.user?.tenantId) return [];

    const channels = await prisma.channel.findMany({
        where: {
            tenantId: session.user.tenantId,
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
    if (!session?.user?.email || !session?.user?.tenantId) return null;
    return await prisma.member.findUnique({
        where: {
            email: session.user.email,
            tenantId: session.user.tenantId
        },
        select: { id: true, firstName: true, lastName: true, avatar: true }
    });
}

export async function createChannel(name: string, type: "PUBLIC" | "DEPARTMENT" | "HOMECELL", targetId: string, creatorId: string) {
    try {
        const session = await auth();
        if (!session?.user?.tenantId) return { success: false, error: "Unauthorized" };

        // PERMISSION CHECK
        if (type === "PUBLIC") {
            // Public channels - everyone can see (for now)
        } else if (type === "DEPARTMENT") {
            // Check if creator is a LEADER in this department
            const membership = await prisma.departmentMember.findFirst({
                where: {
                    departmentId: targetId,
                    memberId: creatorId,
                    role: "LEADER",
                    department: { tenantId: session.user.tenantId }
                }
            });
            if (!membership) {
                return { success: false, error: "Only Department Leaders can create channels." };
            }
        }

        await prisma.channel.create({
            data: {
                name,
                type,
                targetId,
                tenantId: session.user.tenantId
            }
        });
        revalidatePath("/app/community");
        return { success: true };
    } catch (e) {
        return { success: false, error: "Failed to create channel" };
    }
}

// 2. MESSAGES
export async function getMessages(channelId: string) {
    const session = await auth();
    if (!session?.user?.tenantId) return [];

    return await prisma.chatMessage.findMany({
        where: {
            channelId,
            channel: { tenantId: session.user.tenantId }
        },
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
        if (!session?.user?.tenantId) return { success: false, error: "Unauthorized" };

        let realSenderId = senderId;

        if (!session?.user?.email || !session?.user?.tenantId) return { success: false, error: "Unauthorized" };

        const member = await prisma.member.findUnique({
            where: {
                email: session.user.email,
                tenantId: session.user.tenantId
            }
        });
        if (member) realSenderId = member.id;

        // Verify channel ownership
        const channel = await prisma.channel.findUnique({
            where: { id: channelId, tenantId: session.user.tenantId }
        });
        if (!channel) return { success: false, error: "Channel not found" };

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

// NOTE: Prayer request actions have been moved to @/app/actions/prayer.ts
// Import from there for getPrayerRequests, createPrayerRequest, prayForRequest


// 4. CALLS (VOICE & VIDEO)
export async function startCall(channelId: string, initiatorId: string) {
    const session = await auth();
    if (!session?.user?.tenantId) return { success: false, error: "Unauthorized" };

    try {
        // Verify channel ownership
        const channel = await prisma.channel.findUnique({
            where: { id: channelId, tenantId: session.user.tenantId }
        });
        if (!channel) return { success: false, error: "Channel not found" };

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
    const session = await auth();
    if (!session?.user?.tenantId) return { success: false, error: "Unauthorized" };

    try {
        await prisma.call.updateMany({
            where: {
                channelId,
                status: "ACTIVE",
                channel: { tenantId: session.user.tenantId }
            },
            data: { status: "ENDED", endedAt: new Date() }
        });
        revalidatePath(`/app/community`);
        return { success: true };
    } catch (e) {
        return { success: false, error: "Failed to end call" };
    }
}

export async function getActiveCall(channelId: string) {
    const session = await auth();
    if (!session?.user?.tenantId) return null;

    return await prisma.call.findFirst({
        where: {
            channelId,
            status: "ACTIVE",
            channel: { tenantId: session.user.tenantId }
        },
        include: { initiator: true }
    });
}

// 5. GROUPS DISCOVERY
export async function getExploreGroups() {
    const session = await auth();
    // We need the member ID to know what they've already joined
    let memberId: string | undefined;
    let joinedHomeCellId: string | undefined;

    if (!session?.user?.email || !session?.user?.tenantId) {
        return { departments: [], homeCells: [] };
    }

    const member = await prisma.member.findUnique({
        where: { email: session.user.email, tenantId: session.user.tenantId },
        select: { id: true, homeCellId: true }
    });
    memberId = member?.id;
    joinedHomeCellId = member?.homeCellId ?? undefined;

    if (!session?.user?.tenantId) return { departments: [], homeCells: [] };

    const [departments, homeCells] = await Promise.all([
        prisma.department.findMany({
            where: { tenantId: session.user.tenantId },
            include: {
                _count: { select: { members: true } },
                members: memberId ? { where: { memberId } } : false
            }
        }),
        prisma.homeCell.findMany({
            where: { tenantId: session.user.tenantId },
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
        where: {
            email: session.user.email,
            tenantId: session.user.tenantId || ""
        }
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
                const dept = await prisma.department.findUnique({
                    where: { id: id, tenantId: session.user.tenantId }
                });
                if (dept) {
                    await prisma.channel.create({
                        data: {
                            name: dept.name,
                            type: "DEPARTMENT",
                            targetId: id,
                            tenantId: session.user.tenantId
                        }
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
                const cell = await prisma.homeCell.findUnique({
                    where: { id: id, tenantId: session.user.tenantId }
                });
                if (cell) {
                    await prisma.channel.create({
                        data: {
                            name: cell.name,
                            type: "HOMECELL",
                            targetId: id,
                            tenantId: session.user.tenantId
                        }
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
