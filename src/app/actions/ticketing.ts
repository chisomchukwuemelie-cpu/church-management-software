"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

export async function processEventTicket(eventId: string, isPaid: boolean, transactionId?: string) {
    try {
        const session = await auth();
        if (!session?.user?.email || !session?.user?.tenantId) return { success: false, error: "Unauthorized" };

        const member = await prisma.member.findFirst({
            where: { email: session.user.email, tenantId: session.user.tenantId }
        });

        if (!member) return { success: false, error: "Member not found" };

        const event = await prisma.event.findFirst({
            where: { id: eventId, tenantId: session.user.tenantId }
        });

        if (!event) return { success: false, error: "Event not found" };

        if (event.capacity) {
            const currentTickets = await prisma.ticket.count({
                where: { eventId, status: "VALID" }
            });
            if (currentTickets >= event.capacity) return { success: false, error: "Event is sold out" };
        }

        // Generate a secure ticket hash
        const ticketCode = `TKT-${new Date().getTime()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

        const ticket = await prisma.ticket.create({
            data: {
                qrCode: ticketCode,
                eventId,
                memberId: member.id,
                transactionId: isPaid ? transactionId : undefined,
                tenantId: session.user.tenantId
            }
        });

        return { success: true, ticket };
    } catch (e) {
        console.error("Ticketing error:", e);
        return { success: false, error: "Failed to generate ticket" };
    }
}
