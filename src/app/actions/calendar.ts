"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { startOfMonth, endOfMonth, parseISO } from "date-fns";
import { revalidatePath } from "next/cache";

export async function getCalendarEvents(monthDate: Date | string) {
    const session = await auth();
    if (!session) return { events: [], appointments: [] };

    try {
        const date = typeof monthDate === 'string' ? parseISO(monthDate) : monthDate;
        const start = startOfMonth(date);
        const end = endOfMonth(date);

        const [events, appointments, pendingRequests] = await Promise.all([
            prisma.event.findMany({
                where: {
                    date: {
                        gte: start,
                        lte: end
                    },
                    status: "APPROVED"
                },
                orderBy: { date: 'asc' }
            }),
            prisma.appointment.findMany({
                where: {
                    startTime: {
                        gte: start,
                        lte: end
                    }
                },
                orderBy: { startTime: 'asc' }
            }),
            prisma.event.findMany({
                where: {
                    status: "PENDING"
                },
                orderBy: { createdAt: 'asc' }
            })
        ]);

        return { events, appointments, pendingRequests };
    } catch (error) {
        console.error("Error fetching calendar data:", error);
        return { events: [], appointments: [], pendingRequests: [] };
    }
}

export async function createAppointment(data: {
    title: string;
    type: string;
    startTime: Date;
    endTime: Date;
    notes?: string;
    attendeeId?: string;
    hostId?: string;
}) {
    const session = await auth();
    if (!session) return { success: false, error: "Unauthorized" };

    try {
        const appointment = await prisma.appointment.create({
            data: {
                title: data.title,
                type: data.type,
                startTime: data.startTime,
                endTime: data.endTime,
                notes: data.notes,
                attendeeId: data.attendeeId,
                hostId: data.hostId || session.user?.id
            }
        });

        revalidatePath("/admin/calendar");
        return { success: true, appointment };
    } catch (error) {
        console.error("Error creating appointment:", error);
        return { success: false, error: "Failed to create appointment" };
    }
}
