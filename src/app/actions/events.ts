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
                date: {
                    gte: new Date()
                },
                status: "APPROVED"
            },
            orderBy: {
                date: "asc"
            },
            take: 10
        });

        return events;
    } catch (error) {
        console.error("Error fetching events:", error);
        return [];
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
                status: "APPROVED" // Admins create approved events directly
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
                requestedBy: member?.id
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
            where: { id: eventId },
            data: { status }
        });
        revalidatePath("/admin/calendar");
        revalidatePath("/app/events");
        return { success: true };
    } catch (e) {
        return { success: false, error: "Failed to update status" };
    }
}
