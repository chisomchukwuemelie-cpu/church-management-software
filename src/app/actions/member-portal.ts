"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { wrapAction } from "@/lib/action-utils";
import { DashboardData, MemberProfile } from "@/types/hub";

export async function getMemberProfile() {
    return wrapAction(async () => {
        const session = await auth();
        if (!session?.user?.tenantId) throw new Error("Unauthorized");

        const email = session.user.email || undefined;
        const phone = (session.user as any).phone || undefined;

        if (!email && !phone) throw new Error("No identifier in session");

        const member = await prisma.member.findFirst({
            where: {
                tenantId: session.user.tenantId,
                OR: [
                    ...(email ? [{ email }] : []),
                    ...(phone ? [{ phone }] : []),
                ],
            },
            include: {
                household: {
                    include: {
                        members: true
                    }
                }
            }
        });
        return member as MemberProfile;
    });
}

export async function getMemberDashboardData() {
    return wrapAction(async () => {
        const session = await auth();
        if (!session?.user?.tenantId) throw new Error("Unauthorized");

        const email = session.user.email || undefined;
        const phone = (session.user as any).phone || undefined;
        const tenantId = session.user.tenantId;

        if (!email && !phone) throw new Error("No identifier in session");

        const member = await prisma.member.findFirst({
            where: {
                tenantId,
                OR: [
                    ...(email ? [{ email }] : []),
                    ...(phone ? [{ phone }] : []),
                ],
            },
            include: { household: true }
        });

        if (!member) {
            // Return empty/null stats so the frontend can gracefully show the "Member Profile Required" UI without crashing.
            return {
                member: null,
                isLive: false,
                liveEvent: null,
                devotional: null,
                nextEvent: null,
                globalStats: { soulsReached: 0 },
                personalStats: [],
                milestones: [],
                givingLevel: "Bronze",
                givingStatus: "None"
            } as unknown as DashboardData;
        }

        const [
            liveStatus,
            devotional,
            nextEvent,
            memberCount,
            serviceStats,
            deptMembers,
            attendances,
            volunteers,
            prayers
        ] = await Promise.all([
            prisma.event.findFirst({
                where: {
                    tenantId,
                    date: { gte: new Date(Date.now() - 3600000) }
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
            }),
            prisma.member.count({ where: { tenantId } }),
            prisma.serviceReport.aggregate({
                where: { tenantId },
                _sum: { totalAttendance: true }
            }),
            // Relations queried manually to avoid type issues if generate failed
            prisma.departmentMember.findMany({ where: { memberId: member.id } }),
            prisma.attendance.count({ where: { memberId: member.id } }),
            prisma.volunteerAssignment.count({ where: { memberId: member.id } }),
            prisma.prayerRequest.count({ where: { authorId: member.id } })
        ]);
        // Dynamic soul count
        const soulsReached = (memberCount || 0) + (serviceStats._sum.totalAttendance || 0);

        // Financial Impact / Giving Dynamics (Competitive Feature)
        const totalGiven = await prisma.transaction.aggregate({
            where: { memberId: member.id, category: 'INCOME', tenantId },
            _sum: { amount: true }
        }).then(res => res._sum.amount || 0);

        let givingLevel = "Bronze";
        let givingStatus = "Joyful Giver";

        if (totalGiven > 5000) {
            givingLevel = "Diamond";
            givingStatus = "Kingdom Pillar";
        } else if (totalGiven > 1000) {
            givingLevel = "Gold";
            givingStatus = "Kingdom Builder";
        } else if (totalGiven > 500) {
            givingLevel = "Silver";
            givingStatus = "Consistent Giver";
        }

        // Milestones (CCI Style: Growth Path)
        const milestones = [
            { id: "1", label: "Discovered", description: "First visit recorded", status: "completed" as const },
            { id: "2", label: "Connected", description: "Attended 3+ services", status: attendances >= 3 ? "completed" as const : "current" as const },
            { id: "3", label: "Serving", description: "Active in a department", status: deptMembers.length > 0 ? "completed" as const : (attendances >= 3 ? "current" as const : "upcoming" as const) },
            { id: "4", label: "Leading", description: "Department Lead / Pastor", status: deptMembers.some(dm => dm.role === 'LEADER') ? "completed" as const : (deptMembers.length > 0 ? "current" as const : "upcoming" as const) },
        ];

        // Personal Stats
        const personalStats = [
            { label: "Hours Served", value: volunteers * 2, iconType: "CLOCK" as const },
            { label: "Prayers Shared", value: prayers, iconType: "HEART" as const },
            { label: "Groups Joined", value: deptMembers.length, iconType: "USERS" as const },
            { label: "Attendance", value: attendances > 0 ? `${Math.min(100, (attendances / 5) * 100).toFixed(0)}%` : "0%", iconType: "ACTIVITY" as const },
        ];

        return {
            member: member as MemberProfile,
            isLive: liveStatus ? true : false,
            liveEvent: liveStatus,
            devotional,
            nextEvent,
            globalStats: {
                soulsReached: soulsReached > 0 ? soulsReached : 0
            },
            personalStats,
            milestones,
            givingLevel,
            givingStatus
        } as DashboardData;
    });
}

export async function getMemberQRCode(memberId: string) {
    return memberId;
}
