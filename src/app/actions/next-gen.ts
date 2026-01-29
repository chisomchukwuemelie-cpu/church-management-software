"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";

// Get or Create today's Service Event for Check-in
export async function getEventForCheckIn() {
    const session = await auth();
    if (!session) return null;
    const today = new Date();
    const startOfDay = new Date(today.setHours(0, 0, 0, 0));
    const endOfDay = new Date(today.setHours(23, 59, 59, 999));

    try {
        // Try to find an existing event for today
        let event = await prisma.event.findFirst({
            where: {
                date: {
                    gte: startOfDay,
                    lte: endOfDay
                },
                OR: [
                    { type: "SUNDAY" },
                    { type: "MIDWEEK" },
                    { type: "PROGRAM" }
                ]
            }
        });

        // If no event, create a placeholder "Sunday Service" (or relevant day)
        if (!event) {
            const isSunday = today.getDay() === 0;
            const isWednesday = today.getDay() === 3;

            event = await prisma.event.create({
                data: {
                    name: isSunday ? "Sunday Service" : isWednesday ? "Midweek Service" : "General Service",
                    type: isSunday ? "SUNDAY" : isWednesday ? "MIDWEEK" : "PROGRAM",
                    date: new Date(),
                    description: "Auto-created for Check-in"
                }
            });
        }

        return event;
    } catch (error) {
        console.error("Error getting check-in event:", error);
        return null; // Handle error gracefully in UI
    }
}

export async function searchChildren(query: string) {
    const session = await auth();
    if (!session) return [];
    if (!query || query.length < 2) return [];

    try {
        // Search for members who match query AND are likely children (e.g. no phone or strict status check if implemented)
        // For now, we search ALL members but in a real app we'd filter by Age < 13 or specific Status
        return await prisma.member.findMany({
            where: {
                OR: [
                    { firstName: { contains: query } }, // Case-insensitive handled by Prisma/DB config usually, or simplified here
                    { lastName: { contains: query } },
                    { phone: { contains: query } } // Parents' phone might be linked to child in future, but for now searching child directly
                ]
            },
            include: {
                household: true // To show parents/family name
            },
            take: 10
        });
    } catch (error) {
        console.error("Error searching children:", error);
        return [];
    }
}

export async function checkInChild(childId: string, eventId: string) {
    const session = await auth();
    if (!session) return { success: false, error: "Unauthorized" };

    try {
        // Check if already checked in
        const existing = await prisma.attendance.findUnique({
            where: {
                eventId_memberId: {
                    eventId,
                    memberId: childId
                }
            }
        });

        if (existing) {
            return { success: false, error: "Already checked in" };
        }

        await prisma.attendance.create({
            data: {
                eventId,
                memberId: childId,
                status: "PRESENT"
            }
        });

        revalidatePath("/next-gen");
        return { success: true };
    } catch (error) {
        console.error("Check-in failed:", error);
        return { success: false, error: "Check-in failed" };
    }
}

export async function checkOutChild(childId: string, eventId: string) {
    const session = await auth();
    if (!session) return { success: false, error: "Unauthorized" };

    try {
        // Find the attendance record
        const record = await prisma.attendance.findUnique({
            where: {
                eventId_memberId: {
                    eventId,
                    memberId: childId
                }
            }
        });

        if (record) {
            // For now, we just delete the attendance to "undo" check-in or we could update status to "LEFT"
            // Let's delete for simplicity in this MVP so they disappear from list
            await prisma.attendance.delete({
                where: { id: record.id }
            });
        }

        revalidatePath("/next-gen");
        return { success: true };
    } catch (error) {
        return { success: false, error: "Check-out failed" };
    }
}

export async function getCheckedInKids(eventId: string) {
    const session = await auth();
    if (!session) return [];
    try {
        return await prisma.attendance.findMany({
            where: {
                eventId,
                status: "PRESENT"
            },
            include: {
                member: {
                    include: {
                        household: true
                    }
                }
            },
            orderBy: {
                // created_at is not on Attendance in schema provided? Let's check schema.
                // Schema has @@unique but no createdAt? 
                // Wait, schema has id, eventId, memberId, status.
                // It DOES NOT have createdAt.
                // We'll trust default sort or add createdAt if needed. 
                // Checking schema... it has NO createdAt on Attendance. 
                // We will sort by ID or just default.
                member: {
                    firstName: "asc"
                }
            }
        });
    } catch (error) {
        console.error("Error fetching checked-in kids:", error);
        return [];
    }
}
