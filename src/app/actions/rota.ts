
"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";

/**
 * Fetches all volunteer assignments for a date range
 */
export async function getRotaData(startDate: Date, endDate: Date) {
    const session = await auth();
    if (!session?.user?.tenantId) return [];

    return await prisma.volunteerAssignment.findMany({
        where: {
            tenantId: session.user.tenantId,
            event: {
                date: {
                    gte: startDate,
                    lte: endDate
                }
            }
        },
        include: {
            member: {
                select: {
                    id: true,
                    firstName: true,
                    lastName: true,
                    avatar: true,
                    phone: true
                }
            },
            event: {
                select: {
                    id: true,
                    name: true,
                    date: true
                }
            }
        },
        orderBy: {
            event: {
                date: "asc"
            }
        }
    });
}

/**
 * Assigns a volunteer to a role for an event
 */
export async function assignVolunteer(data: {
    eventId: string;
    memberId: string;
    role: string;
    notes?: string;
}) {
    const session = await auth();
    if (!session?.user?.tenantId) return { error: "Unauthorized" };

    try {
        await prisma.volunteerAssignment.upsert({
            where: {
                eventId_memberId_role: {
                    eventId: data.eventId,
                    memberId: data.memberId,
                    role: data.role
                }
            },
            update: {
                notes: data.notes,
                status: "PENDING"
            },
            create: {
                ...data,
                tenantId: session.user.tenantId,
                status: "PENDING"
            }
        });

        revalidatePath("/admin/units/rota");
        return { success: true };
    } catch (error) {
        console.error("Assign Volunteer Error:", error);
        return { error: "Failed to assign volunteer" };
    }
}

/**
 * Updates assignment status (CONFIRMED/DECLINED)
 */
export async function updateAssignmentStatus(assignmentId: string, status: "CONFIRMED" | "DECLINED" | "PENDING") {
    const session = await auth();
    if (!session?.user?.tenantId) return { error: "Unauthorized" };

    try {
        await prisma.volunteerAssignment.update({
            where: { id: assignmentId },
            data: { status }
        });

        revalidatePath("/admin/units/rota");
        return { success: true };
    } catch (error) {
        return { error: "Failed to update status" };
    }
}

/**
 * Deletes an assignment
 */
export async function removeAssignment(assignmentId: string) {
    const session = await auth();
    if (!session?.user?.tenantId) return { error: "Unauthorized" };

    try {
        await prisma.volunteerAssignment.delete({
            where: { id: assignmentId }
        });

        revalidatePath("/admin/units/rota");
        return { success: true };
    } catch (error) {
        return { error: "Failed to remove assignment" };
    }
}

/**
 * Fetches upcoming events for scheduling
 */
export async function getUpcomingEvents() {
    const session = await auth();
    if (!session?.user?.tenantId) return [];

    return await prisma.event.findMany({
        where: {
            tenantId: session.user.tenantId,
            date: { gte: new Date() }
        },
        orderBy: { date: "asc" },
        take: 10
    });
}
