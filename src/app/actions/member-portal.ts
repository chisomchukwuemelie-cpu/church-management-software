"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function getMemberProfile() {
    const session = await auth();
    if (!session || !session.user?.email) return null;

    try {
        const member = await prisma.member.findFirst({
            where: { email: session.user.email },
            include: {
                household: {
                    include: {
                        members: true
                    }
                }
            }
        });
        return member;
    } catch (error) {
        console.error("Error fetching member profile:", error);
        return null;
    }
}

export async function getMemberDashboardData() {
    const session = await auth();
    if (!session || !session.user?.email || !session.user?.tenantId) return null;

    try {
        const email = session.user.email;
        const tenantId = session.user.tenantId;

        const [member, liveStatus, devotional, nextEvent] = await Promise.all([
            prisma.member.findFirst({
                where: { email, tenantId },
                include: { household: true }
            }),
            prisma.event.findFirst({
                where: {
                    tenantId,
                    date: { gte: new Date(Date.now() - 3600000) } // Started in last hour
                },
                orderBy: { date: "asc" }
            }),
            prisma.devotional.findFirst({
                where: { tenantId },
                orderBy: { date: "desc" }
            }),
            prisma.event.findFirst({
                where: {
                    tenantId,
                    date: { gt: new Date() }
                },
                orderBy: { date: "asc" }
            })
        ]);

        return {
            member,
            isLive: liveStatus ? true : false,
            liveEvent: liveStatus,
            devotional,
            nextEvent
        };
    } catch (error) {
        console.error("Error fetching dashboard data:", error);
        return null;
    }
}

export async function getMemberQRCode(memberId: string) {
    return memberId;
}
