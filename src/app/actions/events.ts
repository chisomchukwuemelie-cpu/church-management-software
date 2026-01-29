"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

export async function getUpcomingEvents() {
    const session = await auth();
    if (!session) return [];

    try {
        const events = await prisma.event.findMany({
            where: {
                date: {
                    gte: new Date()
                }
            },
            orderBy: {
                date: "asc"
            },
            take: 10
        });

        // If no events, return some fallback mock events so the UI isn't empty for the first deployment
        if (events.length === 0) {
            return [];
        }

        return events;
    } catch (error) {
        console.error("Error fetching events:", error);
        return [];
    }
}
