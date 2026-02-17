"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";

export async function getUpcomingEvents() {
    const session = await auth();
    if (!session) return [];

    try {
        const events = await prisma.event.findMany({
            where: {
                tenantId: session.user.tenantId,
                date: {
                    gte: new Date()
                },
                status: "APPROVED"
            },
            include: {
                attendances: {
                    where: {
                        member: {
                            email: session.user.email
                        }
                    }
                }
            },
            orderBy: {
                date: "asc"
            },
            take: 10
        });

        // Map to include isRegistered flag
        return events.map(event => ({
            ...event,
            isRegistered: event.attendances.length > 0
        }));
    } catch (error) {
        console.error("Error fetching events:", error);
        return [];
    }
}

export async function registerForEvent(eventId: string) {
    const session = await auth();
    if (!session?.user?.email) return { success: false, error: "Unauthorized" };

    const member = await prisma.member.findFirst({
        where: {
            email: session.user.email,
            tenantId: session.user.tenantId
        },
        select: { id: true }
    });

    if (!member) return { success: false, error: "Member profile not found" };

    try {
        await prisma.attendance.create({
            data: {
                eventId,
                memberId: member.id,
                status: "REGISTERED"
            }
        });

        revalidatePath("/app/events");
        revalidatePath("/admin/calendar");
        return { success: true };
    } catch (error) {
        console.error("Error registering for event:", error);
        return { success: false, error: "Failed to register" };
    }
}

export async function createEvent(data: {
    name: string;
    type: string;
    date: Date;
    location?: string;
    description?: string;
}) {
    const session = await auth();
    if (!session) return { success: false, error: "Unauthorized" };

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
    if (!session?.user?.email) return { success: false, error: "Unauthorized" };

    const member = await prisma.member.findFirst({
        where: { email: session.user.email },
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
    if (!session) return { success: false, error: "Unauthorized" };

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
    if (!session) return { success: false, error: "Unauthorized" };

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

        // Check in
        await prisma.attendance.upsert({
            where: {
                eventId_memberId: {
                    eventId,
                    memberId
                }
            },
            update: {
                status: "PRESENT",
                // checkInTime: new Date() // Schema doesn't have checkInTime yet, using updatedAt implies it
            },
            create: {
                eventId,
                memberId,
                status: "PRESENT"
            }
        });

        revalidatePath("/admin/events");
        revalidatePath(`/admin/events/${eventId}`);
        return { success: true, memberName: `${member.firstName} ${member.lastName}` };
    } catch (error) {
        console.error("Check-in error:", error);
        return { success: false, error: "Failed to check in" };
    }
}

export async function getTodaysEvent() {
    const session = await auth();
    if (!session) return null;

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
