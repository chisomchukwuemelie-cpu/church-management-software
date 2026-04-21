
"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";
// PERMISSIONS constant removed — use canRole() / hasPermission() from @/lib/permissions instead

// --- Types ---

export interface RoleWithCount {
    id: string;
    name: string;
    description: string | null;
    isSystem: boolean;
    userCount: number;
    permissionCount: number;
}

export interface PermissionGroup {
    category: string;
    permissions: string[];
}

// --- Helpers ---

export async function getAllPermissions() {
    // In a real app, we might query strict `Permission` records from DB if we seed them.
    // For now, we'll return the structure defined in code to populate the UI.
    // If we want to be dynamic, we could sync PERMISSIONS cert to DB on startup.
    // Here we just regroup the flat list for UI convenience.

    return [
        { category: "Members", permissions: ["member.view", "member.create", "member.edit", "member.delete"] },
        { category: "Finance", permissions: ["finance.view", "finance.manage"] },
        { category: "Events", permissions: ["event.view", "event.manage"] },
        { category: "Settings", permissions: ["settings.manage"] },
        { category: "System", permissions: ["audit.view", "system.manage"] },
    ];
}

// --- Actions ---

export async function getRoles() {
    const session = await auth();
    if (!session?.user?.tenantId) return [];

    const roles = await prisma.role.findMany({
        where: { tenantId: session.user.tenantId },
        include: {
            _count: {
                select: { users: true, permissions: true }
            }
        },
        orderBy: { name: 'asc' }
    });

    return roles.map(r => ({
        id: r.id,
        name: r.name,
        description: r.description,
        isSystem: r.isSystem,
        userCount: r._count.users,
        permissionCount: r._count.permissions
    }));
}

export async function getRole(id: string) {
    const session = await auth();
    if (!session?.user?.tenantId) return null;

    return await prisma.role.findUnique({
        where: { id, tenantId: session.user.tenantId },
        include: {
            permissions: {
                include: {
                    permission: true
                }
            }
        }
    });
}

export async function createRole(data: { name: string; description?: string; permissions: string[] }) {
    const session = await auth();
    if (!session?.user?.tenantId) return { success: false, error: "Unauthorized" };
    const tenantId = session.user.tenantId;

    try {
        await prisma.$transaction(async (tx) => {
            // 1. Create Role
            const role = await tx.role.create({
                data: {
                    name: data.name,
                    description: data.description,
                    tenantId,
                    isSystem: false
                }
            });

            // 2. Link Permissions
            // We need to ensure Permission records exist in DB first.
            // For this implementation, we assume we might need to upsert them or find them.
            // Let's assume we find them by 'action'.

            for (const action of data.permissions) {
                // Find or create the permission record (global or per-tenant? Permission model doesn't have tenantId usually, it's abstract)
                // Returning to schema... Permission has NO tenantId. It's global.
                // But we should be careful. If multiple tenants use same DB, they share Permission defs.
                // That is fine for "member.create".

                let perm = await tx.permission.findUnique({ where: { action } });
                if (!perm) {
                    perm = await tx.permission.create({ data: { action, description: action } });
                }

                await tx.rolePermission.create({
                    data: {
                        roleId: role.id,
                        permissionId: perm.id
                    }
                });
            }
        });

        revalidatePath("/admin/settings/roles");
        return { success: true };
    } catch (error) {
        console.error("Failed to create role:", error);
        return { success: false, error: "Failed to create role" };
    }
}

export async function updateRole(id: string, data: { name: string; description?: string; permissions: string[] }) {
    const session = await auth();
    if (!session?.user?.tenantId) return { success: false, error: "Unauthorized" };
    const tenantId = session.user.tenantId;

    try {
        const role = await prisma.role.findUnique({ where: { id, tenantId } });
        if (!role) return { success: false, error: "Role not found" };

        await prisma.$transaction(async (tx) => {
            // 1. Update basic info
            await tx.role.update({
                where: { id },
                data: {
                    name: data.name,
                    description: data.description
                }
            });

            // 2. Sync Permissions (Delete all, re-add is simplest strategy for now)
            await tx.rolePermission.deleteMany({ where: { roleId: id } });

            for (const action of data.permissions) {
                let perm = await tx.permission.findUnique({ where: { action } });
                if (!perm) {
                    // Auto-create permission def if missing (lazy loading)
                    perm = await tx.permission.create({ data: { action, description: action } });
                }

                await tx.rolePermission.create({
                    data: {
                        roleId: id,
                        permissionId: perm.id
                    }
                });
            }
        });

        revalidatePath("/admin/settings/roles");
        revalidatePath(`/admin/settings/roles/${id}`);
        return { success: true };
    } catch (error) {
        console.error("Failed to update role:", error);
        return { success: false, error: "Failed to update role" };
    }
}

export async function deleteRole(id: string) {
    const session = await auth();
    if (!session?.user?.tenantId) return { success: false, error: "Unauthorized" };
    const tenantId = session.user.tenantId;

    try {
        const role = await prisma.role.findUnique({ where: { id, tenantId } });
        if (!role) return { success: false, error: "Role not found" };
        if (role.isSystem) return { success: false, error: "Cannot delete system roles" };

        // Check if users are assigned?
        const userCount = await prisma.user.count({ where: { roleId: id } });
        if (userCount > 0) return { success: false, error: "Cannot delete role assigned to users" };

        await prisma.role.delete({ where: { id } });
        revalidatePath("/admin/settings/roles");
        return { success: true };
    } catch (error) {
        console.error("Failed to delete role:", error);
        return { success: false, error: "Failed to delete role" };
    }
}
