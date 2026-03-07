
import { prisma } from "@/lib/prisma";

export class EventService {
    static async getUpcomingEvents(tenantId: string, memberEmail?: string) {
        const events = await prisma.event.findMany({
            where: {
                tenantId,
                date: { gte: new Date() },
                status: "APPROVED"
            },
            include: {
                attendances: memberEmail ? {
                    where: { member: { email: memberEmail } }
                } : false
            },
            orderBy: { date: "asc" },
            take: 10
        });

        if (!memberEmail) return events.map(e => ({ ...e, isRegistered: false }));

        return events.map(event => ({
            ...event,
            isRegistered: (event as any).attendances?.length > 0
        }));
    }

    static async registerMemberForEvent(tenantId: string, memberEmail: string, eventId: string) {
        const member = await prisma.member.findFirst({
            where: { email: memberEmail, tenantId },
            select: { id: true }
        });

        if (!member) throw new Error("Member profile not found");

        const event = await prisma.event.findUnique({
            where: { id: eventId, tenantId }
        });

        if (!event) throw new Error("Event not found");

        return await prisma.attendance.create({
            data: {
                eventId,
                memberId: member.id,
                status: "REGISTERED"
            }
        });
    }
}
