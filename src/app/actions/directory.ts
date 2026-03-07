"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

export async function getMemberDirectory({
    search = "",
    departmentId = "",
    limit = 20
}: {
    search?: string;
    departmentId?: string;
    limit?: number;
} = {}) {
    try {
        const session = await auth();
        if (!session?.user?.tenantId) return [];

        const members = await prisma.member.findMany({
            where: {
                tenantId: session.user.tenantId,
                status: "MEMBER",
                OR: search ? [
                    { firstName: { contains: search, mode: 'insensitive' } },
                    { lastName: { contains: search, mode: 'insensitive' } },
                ] : undefined,
                departmentMembers: departmentId ? {
                    some: { departmentId }
                } : undefined
            },
            select: {
                id: true,
                firstName: true,
                lastName: true,
                avatar: true,
                title: true,
                departmentMembers: {
                    include: {
                        department: {
                            select: { name: true }
                        }
                    }
                }
            },
            take: limit,
            orderBy: { firstName: 'asc' }
        });

        return members;
    } catch (error) {
        console.error("Error fetching directory:", error);
        return [];
    }
}

export async function getDirectoryDepartments() {
    try {
        const session = await auth();
        if (!session?.user?.tenantId) return [];

        const departments = await prisma.department.findMany({
            where: { tenantId: session.user.tenantId },
            select: { id: true, name: true },
            orderBy: { name: 'asc' }
        });
        return departments;
    } catch (error) {
        return [];
    }
}
