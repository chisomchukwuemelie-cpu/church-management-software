"use server";

import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";

export async function getPeople({
    page = 1,
    limit = 10,
    search = "",
    filter = "ALL"
}: {
    page?: number;
    limit?: number;
    search?: string;
    filter?: string;
}) {
    const session = await auth();
    if (!session) throw new Error("Unauthorized");

    const skip = (page - 1) * limit;

    const where: Prisma.MemberWhereInput = {
        OR: search ? [
            { firstName: { contains: search } },
            { lastName: { contains: search } },
            { email: { contains: search } },
            { phone: { contains: search } },
        ] : undefined,
        status: filter !== "ALL" ? filter : undefined,
    };

    const [members, total] = await Promise.all([
        prisma.member.findMany({
            where,
            skip,
            take: limit,
            orderBy: { createdAt: "desc" },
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

export async function getPerson(id: string) {
    const session = await auth();
    if (!session) throw new Error("Unauthorized");

    return await prisma.member.findUnique({
        where: { id },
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
}

export async function createPerson(data: Prisma.MemberCreateInput) {
    const session = await auth();
    if (!session) return { success: false, error: "Unauthorized" };

    try {
        // Generate Member Index (MEM-YYYY-XXXX)
        const member = await prisma.member.create({
            data: {
                ...data
            }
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
            where: { id },
            data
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
        await prisma.member.delete({
            where: { id }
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

    try {
        const note = await prisma.note.create({
            data: {
                content,
                type,
                memberId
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
            OR: [
                { firstName: { contains: query } },
                { lastName: { contains: query } }
            ]
        },
        take: 5,
        select: {
            id: true,
            firstName: true,
            lastName: true,
            status: true
        }
    });
}
