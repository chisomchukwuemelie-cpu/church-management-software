"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";

import { EventService } from "@/services/EventService";
import { wrapAction } from "@/lib/action-utils";

export async function getUpcomingEvents() {
    return wrapAction(async () => {
        const session = await auth();
        if (!session?.user?.tenantId) return [];

        return await EventService.getUpcomingEvents(
            session.user.tenantId!,
            session.user.email || undefined
        );
    });
}

export async function registerForEvent(eventId: string) {
    return wrapAction(async () => {
        const session = await auth();
        if (!session?.user?.email || !session.user.tenantId) throw new Error("Unauthorized access");

        await EventService.registerMemberForEvent(
            session.user.tenantId,
            session.user.email,
            eventId
        );

        revalidatePath("/app/events");
        revalidatePath("/admin/calendar");
        return { success: true };
    });
}

export async function createEvent(data: {
    name: string;
    type: string;
    date: Date;
    location?: string;
    description?: string;
}) {
    const session = await auth();
    if (!session?.user?.tenantId) return { success: false, error: "Unauthorized" };

    try {
        const event = await prisma.event.create({
            data: {
                name: data.name,
                type: data.type,
                date: data.date,
                location: data.location,
                description: data.description,
                status: "APPROVED", // Admins create approved events directly
                tenantId: session.user.tenantId,
            }
        });

        revalidatePath("/admin/calendar");
        revalidatePath("/app/events");
        return { success: true, event };
    } catch (error) {
        console.error("Error creating event:", error);
        return { success: false, error: "Failed to create event" };
    }
}

export async function requestEvent(data: {
    name: string;
    type: string;
    date: Date;
    location?: string;
    description?: string;
}) {
    const session = await auth();
    if (!session?.user?.email || !session.user.tenantId) return { success: false, error: "Unauthorized" };

    const member = await prisma.member.findFirst({
        where: {
            email: session.user.email,
            tenantId: session.user.tenantId
        },
        select: { id: true }
    });

    try {
        await prisma.event.create({
            data: {
                ...data,
                status: "PENDING",
                requestedBy: member?.id,
                tenantId: session.user.tenantId,
            }
        });

        revalidatePath("/admin/calendar"); // Notify admins
        return { success: true };
    } catch (error) {
        console.error("Error requesting event:", error);
        return { success: false, error: "Failed to submit request" };
    }
}

export async function updateEventStatus(eventId: string, status: "APPROVED" | "REJECTED") {
    const session = await auth();
    if (!session?.user?.tenantId) return { success: false, error: "Unauthorized" };

    try {
        await prisma.event.update({
            where: {
                id: eventId,
                tenantId: session.user.tenantId
            },
            data: { status }
        });
        revalidatePath("/admin/calendar");
        revalidatePath("/app/events");
        return { success: true };
    } catch (e) {
        return { success: false, error: "Failed to update status" };
    }
}

export async function checkInMember(memberId: string, eventId: string) {
    const session = await auth();
    if (!session?.user?.tenantId) return { success: false, error: "Unauthorized" };

    try {
        // Verify event exists
        const event = await prisma.event.findUnique({
            where: { id: eventId, tenantId: session.user.tenantId }
        });
        if (!event) return { success: false, error: "Event not found" };

        // Verify member exists
        const member = await prisma.member.findUnique({
            where: { id: memberId, tenantId: session.user.tenantId }
        });
        if (!member) return { success: false, error: "Member not found" };

        // Check for existing attendance
        const existing = await prisma.attendance.findUnique({
            where: { eventId_memberId: { eventId, memberId } }
        });

        if (existing) {
            return { success: true, memberName: `${member.firstName} ${member.lastName}`, alreadyCheckedIn: true };
        }

        // Create attendance record with checkInTime
        await prisma.attendance.create({
            data: {
                eventId,
                memberId,
                status: "PRESENT",
                checkInTime: new Date(),
                metadata: JSON.stringify({ scanSource: "Event Kiosk" })
            }
        });

        // Auto-update ServiceReport demographics
        try {
            const { autoUpdateServiceReport } = await import("./qr");
            if (session.user.tenantId) {
                await autoUpdateServiceReport(session.user.tenantId, memberId);
            }
        } catch { /* Non-critical */ }

        revalidatePath("/admin/events");
        revalidatePath(`/admin/events/${eventId}`);
        revalidatePath("/admin");
        return { success: true, memberName: `${member.firstName} ${member.lastName}`, alreadyCheckedIn: false };
    } catch (error) {
        console.error("Check-in error:", error);
        return { success: false, error: "Failed to check in" };
    }
}

export async function getTodaysEvent() {
    const session = await auth();
    if (!session?.user?.tenantId) return null;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    return await prisma.event.findFirst({
        where: {
            tenantId: session.user.tenantId,
            date: {
                gte: today,
                lt: tomorrow
            },
            status: "APPROVED"
        }
    });
}
