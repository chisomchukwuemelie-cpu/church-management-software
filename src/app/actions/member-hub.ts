"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { wrapAction } from "@/lib/action-utils";
import { revalidatePath } from "next/cache";

/** Get the current member's upcoming volunteer assignments */
export async function getMyAssignments() {
    return wrapAction(async () => {
        const session = await auth();
        if (!session?.user?.email || !session?.user?.tenantId) throw new Error("Unauthorized");

        const member = await prisma.member.findFirst({
            where: { email: session.user.email, tenantId: session.user.tenantId }
        });
        if (!member) throw new Error("Member not found");

        return await prisma.volunteerAssignment.findMany({
            where: {
                memberId: member.id,
                tenantId: session.user.tenantId,
                event: { date: { gte: new Date() } }
            },
            include: {
                event: {
                    select: { id: true, name: true, date: true, location: true, type: true }
                }
            },
            orderBy: { event: { date: "asc" } },
            take: 10
        });
    });
}

/** Confirm or decline a volunteer assignment */
export async function respondToAssignment(assignmentId: string, status: "CONFIRMED" | "DECLINED") {
    return wrapAction(async () => {
        const session = await auth();
        if (!session?.user?.email || !session?.user?.tenantId) throw new Error("Unauthorized");

        const member = await prisma.member.findFirst({
            where: { email: session.user.email, tenantId: session.user.tenantId }
        });
        if (!member) throw new Error("Member not found");

        // Verify assignment belongs to the member
        const assignment = await prisma.volunteerAssignment.findFirst({
            where: { id: assignmentId, memberId: member.id, tenantId: session.user.tenantId }
        });
        if (!assignment) throw new Error("Assignment not found");

        await prisma.volunteerAssignment.update({
            where: { id: assignmentId },
            data: { status }
        });

        revalidatePath("/app/roster");
        return { updated: true };
    });
}

/** Get open volunteer opportunities (events needing volunteers) */
export async function getVolunteerOpportunities() {
    return wrapAction(async () => {
        const session = await auth();
        if (!session?.user?.tenantId) throw new Error("Unauthorized");

        // Get upcoming events that have fewer than expected volunteers
        const upcomingEvents = await prisma.event.findMany({
            where: {
                tenantId: session.user.tenantId,
                date: { gte: new Date() },
                status: "APPROVED"
            },
            include: {
                volunteers: { select: { id: true, role: true } },
                _count: { select: { volunteers: true } }
            },
            orderBy: { date: "asc" },
            take: 10
        });

        return upcomingEvents.map(event => ({
            id: event.id,
            name: event.name,
            type: event.type,
            date: event.date,
            location: event.location,
            volunteerCount: event._count.volunteers,
            roles: event.volunteers.map(v => v.role),
        }));
    });
}

/** Apply to volunteer for an event */
export async function applyToVolunteer(eventId: string, role: string) {
    return wrapAction(async () => {
        const session = await auth();
        if (!session?.user?.email || !session?.user?.tenantId) throw new Error("Unauthorized");

        const member = await prisma.member.findFirst({
            where: { email: session.user.email, tenantId: session.user.tenantId }
        });
        if (!member) throw new Error("Member not found");

        await prisma.volunteerAssignment.create({
            data: {
                eventId,
                memberId: member.id,
                role,
                status: "PENDING",
                tenantId: session.user.tenantId
            }
        });

        revalidatePath("/app/volunteer");
        return { applied: true };
    });
}

/** Get announcements for bulletin */
export async function getAnnouncements() {
    return wrapAction(async () => {
        const session = await auth();
        if (!session?.user?.tenantId) throw new Error("Unauthorized");

        return await prisma.announcement.findMany({
            where: {
                tenantId: session.user.tenantId,
                OR: [
                    { expiresAt: null },
                    { expiresAt: { gte: new Date() } }
                ]
            },
            orderBy: { createdAt: "desc" },
            take: 10
        });
    });
}

/** Get member notifications (aggregated from various sources) */
export async function getMemberNotifications() {
    return wrapAction(async () => {
        const session = await auth();
        if (!session?.user?.email || !session?.user?.tenantId) throw new Error("Unauthorized");

        const member = await prisma.member.findFirst({
            where: { email: session.user.email, tenantId: session.user.tenantId }
        });
        if (!member) return [];

        // Aggregate notifications from multiple sources
        const [assignments, events, announcements] = await Promise.all([
            // Pending roster assignments
            prisma.volunteerAssignment.findMany({
                where: { memberId: member.id, status: "PENDING", event: { date: { gte: new Date() } } },
                include: { event: { select: { name: true, date: true } } },
                orderBy: { createdAt: "desc" },
                take: 5
            }),
            // Upcoming events (next 7 days)
            prisma.event.findMany({
                where: {
                    tenantId: session.user.tenantId,
                    date: { gte: new Date(), lte: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) }
                },
                orderBy: { date: "asc" },
                take: 3
            }),
            // Recent announcements 
            prisma.announcement.findMany({
                where: {
                    tenantId: session.user.tenantId,
                    createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
                },
                orderBy: { createdAt: "desc" },
                take: 3
            })
        ]);

        // Transform into unified notification format
        const notifications: Array<{
            id: string;
            title: string;
            message: string;
            type: "roster" | "event" | "announcement";
            createdAt: Date;
        }> = [];

        for (const a of assignments) {
            notifications.push({
                id: `roster-${a.id}`,
                title: "Roster Reminder",
                message: `You are scheduled for ${a.role} at ${a.event.name}.`,
                type: "roster",
                createdAt: a.createdAt
            });
        }
        for (const e of events) {
            notifications.push({
                id: `event-${e.id}`,
                title: "Upcoming Event",
                message: `${e.name} is coming up on ${e.date.toLocaleDateString()}.`,
                type: "event",
                createdAt: e.createdAt
            });
        }
        for (const ann of announcements) {
            notifications.push({
                id: `ann-${ann.id}`,
                title: ann.title,
                message: ann.content,
                type: "announcement",
                createdAt: ann.createdAt
            });
        }

        // Sort by most recent 
        return notifications.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    });
}
