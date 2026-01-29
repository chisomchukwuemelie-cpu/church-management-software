"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";

// DEPARTMENTS
export async function getDepartments() {
    const session = await auth();
    if (!session) return [];

    return await prisma.department.findMany({
        include: {
            _count: {
                select: { members: true }
            },
            members: {
                take: 5,
                include: { member: true }
            }
        }
    });
}

export async function createDepartment(name: string, description: string) {
    const session = await auth();
    if (!session) return { success: false, error: "Unauthorized" };

    try {
        await prisma.department.create({
            data: { name, description }
        });
        revalidatePath("/admin/units");
        return { success: true };
    } catch (e) {
        return { success: false, error: "Failed to create department" };
    }
}

export async function removeMemberFromDepartment(memberId: string, departmentId: string) {
    const session = await auth();
    if (!session) return { success: false, error: "Unauthorized" };

    try {
        await prisma.departmentMember.deleteMany({
            where: { memberId, departmentId }
        });
        revalidatePath("/admin/units");
        return { success: true };
    } catch (e) {
        return { success: false, error: "Failed to remove member from department" };
    }
}

export async function addMemberToDepartment(memberId: string, departmentId: string, role: string = "MEMBER") {
    const session = await auth();
    if (!session) return { success: false, error: "Unauthorized" };

    try {
        await prisma.departmentMember.create({
            data: { memberId, departmentId, role }
        });
        revalidatePath("/admin/units");
        return { success: true };
    } catch (e) {
        return { success: false, error: "Failed to add member" };
    }
}

// HOMECELLS
export async function getDepartment(id: string) {
    const session = await auth();
    if (!session) throw new Error("Unauthorized");

    return await prisma.department.findUnique({
        where: { id },
        include: {
            _count: {
                select: { members: true }
            },
            members: {
                include: { member: true }
            }
        }
    });
}

export async function getHomeCells() {
    const session = await auth();
    if (!session) return [];

    return await prisma.homeCell.findMany({
        include: {
            _count: {
                select: { members: true }
            },
            members: {
                take: 5
            }
        }
    });
}

export async function createHomeCell(name: string, address?: string, leaderId?: string) {
    try {
        await prisma.homeCell.create({
            data: { name, address, leaderId }
        });
        revalidatePath("/admin/units");
        return { success: true };
    } catch (e) {
        return { success: false, error: "Failed to create homecell" };
    }
}

export async function addMemberToHomeCell(memberId: string, homeCellId: string) {
    try {
        await prisma.member.update({
            where: { id: memberId },
            data: { homeCellId }
        });
        revalidatePath("/admin/units");
        return { success: true };
    } catch (e) {
        return { success: false, error: "Failed to add member to unit" };
    }
}
