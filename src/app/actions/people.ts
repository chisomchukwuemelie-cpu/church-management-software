"use server";

import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { PeopleService } from "@/services/PeopleService";
import { wrapAction } from "@/lib/action-utils";
import { sendFirstTimerWelcomeSms, sendMemberLoginSms, sendMembershipCardSms } from "./onboarding";

export async function getPeople(params: {
    page?: number;
    limit?: number;
    search?: string;
    filters?: {
        status?: string[];
        gender?: string[];
        hasEmail?: boolean;
    };
    sort?: string;
}) {
    return wrapAction(async () => {
        const session = await auth();
        const tenantId = session?.user?.tenantId;
        if (!tenantId) throw new Error("Unauthorized access");

        return await PeopleService.getPeople({
            tenantId,
            ...params
        });
    });
}

export async function getMemberMetrics() {
    const session = await auth();
    if (!session?.user?.tenantId) return null;
    const tenantId = session.user.tenantId;

    const [total, newThisMonth, byGender, byStatus] = await Promise.all([
        // Total
        prisma.member.count({ where: { tenantId } }),

        // New This Month
        prisma.member.count({
            where: {
                tenantId,
                joinedAt: {
                    gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1)
                }
            }
        }),

        // By Gender
        prisma.member.groupBy({
            by: ['gender'],
            where: { tenantId },
            _count: true
        }),

        // By Status
        prisma.member.groupBy({
            by: ['status'],
            where: { tenantId },
            _count: true
        })
    ]);

    return {
        total,
        newThisMonth,
        genderDistribution: byGender.map(g => ({ label: g.gender || "Unknown", value: g._count })),
        statusDistribution: byStatus.map(s => ({ label: s.status, value: s._count }))
    };
}

export async function getPerson(id: string) {
    const session = await auth();
    if (!session) throw new Error("Unauthorized");

    const member = await prisma.member.findUnique({
        where: {
            id,
            tenantId: session.user.tenantId
        },
        include: {
            household: {
                include: {
                    members: true
                }
            },
            notes: {
                orderBy: { createdAt: "desc" },
            },
            attendances: {
                take: 5,
                orderBy: {
                    event: {
                        date: "desc"
                    }
                },
                include: {
                    event: true
                }
            }
        }
    });

    if (!member) return null;

    // Calculate Engagement Score
    const engagement = await calculateEngagementScore(member.id);

    return { ...member, engagement };
}

import { calculateEngagementScore } from "@/lib/engagement";


import { logAudit } from "@/lib/audit";

export async function createPerson(data: Prisma.MemberCreateInput) {
    const session = await auth();
    if (!session?.user?.tenantId) return { success: false, error: "Unauthorized" };

    try {
        // Enforce Plan Limits
        const { checkFeatureLimit } = await import("@/lib/billing-limits");
        const { allowed, limit, current } = await checkFeatureLimit(session.user.tenantId, "MEMBER_COUNT");

        if (!allowed) {
            return {
                success: false,
                error: `Plan Limit Exceeded: Your plan allows ${limit} members. You currently have ${current}. Please upgrade your subscription.`
            };
        }

        // Generate Member Index (MEM-YYYY-XXXX)
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { tenant, household, homeCell, ...rest } = data;

        // Auto-format dates if they come as strings
        if (typeof rest.dob === 'string' && rest.dob) {
            rest.dob = new Date(rest.dob);
        }
        if (typeof rest.anniversary === 'string' && rest.anniversary) {
            rest.anniversary = new Date(rest.anniversary);
        }

        const member = await prisma.member.create({
            data: {
                ...rest,
                tenantId: session.user.tenantId,
            }
        });

        await logAudit({
            action: "CREATE",
            entity: "Member",
            entityId: member.id,
            details: { name: `${member.firstName} ${member.lastName}` },
            tenantId: session.user.tenantId || undefined
        });

        // Send Onboarding SMS + Login Credentials
        if (session.user.tenantId) {
            await sendFirstTimerWelcomeSms(member.id, session.user.tenantId);
            await sendMemberLoginSms(member.id, session.user.tenantId);
        }

        revalidatePath("/admin/people");
        return { success: true, member };
    } catch (error) {
        console.error("Create person error:", error);
        return { success: false, error: "Failed to create person" };
    }
}

export async function updatePerson(id: string, data: Prisma.MemberUpdateInput) {
    const session = await auth();
    if (!session) return { success: false, error: "Unauthorized" };

    try {
        const existingMember = await prisma.member.findUnique({ 
            where: { id, tenantId: session.user.tenantId } 
        });

        const member = await prisma.member.update({
            where: {
                id,
                tenantId: session.user.tenantId
            },
            data
        });

        // Trigger membership card on status promotion
        if (existingMember && existingMember.status !== "MEMBER" && data.status === "MEMBER" && session.user.tenantId) {
            await sendMembershipCardSms(member.id, session.user.tenantId);
        }

        await logAudit({
            action: "UPDATE",
            entity: "Member",
            entityId: member.id,
            details: { updates: Object.keys(data) },
            tenantId: session.user.tenantId || undefined
        });

        revalidatePath(`/admin/people/${id}`);
        revalidatePath("/admin/people");
        return { success: true, member };
    } catch (error) {
        console.error("Update person error:", error);
        return { success: false, error: "Failed to update person" };
    }
}

export async function deletePerson(id: string) {
    const session = await auth();
    if (!session) return { success: false, error: "Unauthorized" };

    try {
        const member = await prisma.member.delete({
            where: {
                id,
                tenantId: session.user.tenantId
            }
        });

        await logAudit({
            action: "DELETE",
            entity: "Member",
            entityId: id,
            details: { name: `${member.firstName} ${member.lastName}` },
            tenantId: session.user.tenantId || undefined
        });

        revalidatePath("/admin/people");
        return { success: true };
    } catch (error) {
        return { success: false, error: "Failed to delete person" };
    }
}


export async function addNote(memberId: string, content: string, type: string = "GENERAL") {
    const session = await auth();
    if (!session) return { success: false, error: "Unauthorized" };

    // Verify member matches tenant
    const member = await prisma.member.findFirst({
        where: { id: memberId, tenantId: session.user.tenantId }
    });
    if (!member) return { success: false, error: "Member not found or access denied" };

    try {
        const note = await prisma.note.create({
            data: {
                content,
                type,
                memberId,
                authorId: session.user.id, // Good practice to track author
            }
        });
        revalidatePath(`/admin/people/${memberId}`);
        return { success: true, note };
    } catch (error) {
        return { success: false, error: "Failed to add note" };
    }
}

export async function searchMembers(query: string) {
    const session = await auth();
    if (!session) return [];

    if (!query) return [];

    // Simple search returning minimal fields for Select inputs
    return await prisma.member.findMany({
        where: {
            tenantId: session.user.tenantId,
            OR: [
                { firstName: { contains: query } },
                { lastName: { contains: query } }
            ]
        },
        take: 5,
        select: {
            id: true,
            memberCode: true,
            firstName: true,
            lastName: true,
            status: true
        }
    });
}

export async function importPeople(members: any[]) {
    const session = await auth();
    if (!session) return { success: false, error: "Unauthorized" };

    try {
        const count = await prisma.member.createMany({
            data: members.map(m => ({
                firstName: m.firstName,
                lastName: m.lastName,
                email: m.email,
                phone: m.phone,
                gender: m.gender,
                status: m.status || "ACTIVE",
                tenantId: session.user.tenantId,
            }))
        });

        revalidatePath("/admin/people");
        return { success: true, count: count.count };
    } catch (error) {
        console.error("Bulk import error:", error);
        return { success: false, error: "Failed to import members" };
    }
}
