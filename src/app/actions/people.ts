"use server";

import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";

export async function getPeople({
    page = 1,
    limit = 10,
    search = "",
    filter = "ALL", // Legacy
    filters = {}, // New: { status?: string[], gender?: string[], hasEmail?: boolean }
    sort = "name_asc" // name_asc, name_desc, newest, oldest
}: {
    page?: number;
    limit?: number;
    search?: string;
    filter?: string;
    filters?: {
        status?: string[];
        gender?: string[];
        hasEmail?: boolean;
    };
    sort?: string;
}) {
    const session = await auth();
    if (!session) throw new Error("Unauthorized");

    const skip = (page - 1) * limit;
    const tenantId = session.user.tenantId;

    // Build Where Clause
    const where: Prisma.MemberWhereInput = {
        tenantId,
        OR: search ? [
            { firstName: { contains: search, mode: 'insensitive' } }, // Case insensitive
            { lastName: { contains: search, mode: 'insensitive' } },
            { email: { contains: search, mode: 'insensitive' } },
            { phone: { contains: search, mode: 'insensitive' } },
            // { memberCode: { contains: search, mode: 'insensitive' } } // Optional if needed
        ] : undefined,
    };

    // Apply Legacy Filter or New Filters
    if (filter !== "ALL") {
        where.status = filter;
    }

    if (filters.status && filters.status.length > 0) {
        where.status = { in: filters.status };
    }

    if (filters.gender && filters.gender.length > 0) {
        where.gender = { in: filters.gender };
    }

    if (filters.hasEmail) {
        where.email = { not: null };
    }

    // Determine Sort Order
    let orderBy: Prisma.MemberOrderByWithRelationInput = { memberCode: "asc" };
    switch (sort) {
        case "name_asc":
            orderBy = { firstName: "asc" };
            break;
        case "name_desc":
            orderBy = { firstName: "desc" };
            break;
        case "newest":
            orderBy = { joinedAt: "desc" };
            break;
        case "oldest":
            orderBy = { joinedAt: "asc" };
            break;
    }

    const [members, total] = await Promise.all([
        prisma.member.findMany({
            where,
            skip,
            take: limit,
            orderBy,
            include: {
                household: true,
                _count: {
                    select: {
                        attendances: true,
                        notes: true,
                    }
                }
            }
        }),
        prisma.member.count({ where })
    ]);

    return {
        members,
        total,
        pages: Math.ceil(total / limit)
    };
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
    if (!session) return { success: false, error: "Unauthorized" };

    try {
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
        const member = await prisma.member.update({
            where: {
                id,
                tenantId: session.user.tenantId
            },
            data
        });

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
