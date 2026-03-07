"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

export async function getLeaderAssignedGroups() {
    try {
        const session = await auth();
        if (!session?.user?.email || !session?.user?.tenantId) return { success: false, error: "Unauthorized" };

        const member = await prisma.member.findFirst({
            where: { email: session.user.email, tenantId: session.user.tenantId },
            include: {
                departmentMembers: {
                    where: { role: { in: ["LEADER", "ASSISTANT"] } },
                    include: { department: true }
                }
            }
        });

        if (!member) return { success: false, error: "Member not found" };

        const homeCells = await prisma.homeCell.findMany({
            where: { leaderId: member.id, tenantId: session.user.tenantId }
        });

        const departments = member.departmentMembers.map(dm => ({
            id: dm.department.id,
            name: dm.department.name,
            type: "DEPARTMENT",
            role: dm.role
        }));

        const cells = homeCells.map(c => ({
            id: c.id,
            name: c.name,
            type: "HOME_CELL",
            role: "LEADER"
        }));

        return {
            success: true,
            isLeader: departments.length > 0 || cells.length > 0,
            groups: [...departments, ...cells]
        };
    } catch (e) {
        console.error(e);
        return { success: false, error: "Failed to fetch groups" };
    }
}

export async function getGroupRoster(groupId: string, type: "DEPARTMENT" | "HOME_CELL") {
    try {
        const session = await auth();
        if (!session?.user?.tenantId) return { success: false, error: "Unauthorized" };

        if (type === "DEPARTMENT") {
            const members = await prisma.departmentMember.findMany({
                where: { departmentId: groupId, department: { tenantId: session.user.tenantId } },
                include: {
                    member: { select: { id: true, firstName: true, lastName: true, phone: true, avatar: true } }
                }
            });
            return { success: true, roster: members.map(m => ({ ...m.member, groupRole: m.role })) };
        } else {
            const members = await prisma.member.findMany({
                where: { homeCellId: groupId, tenantId: session.user.tenantId },
                select: { id: true, firstName: true, lastName: true, phone: true, avatar: true }
            });
            return { success: true, roster: members.map(m => ({ ...m, groupRole: "MEMBER" })) };
        }
    } catch (e) {
        return { success: false, error: "Failed to fetch roster" };
    }
}
