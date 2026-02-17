
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export const PERMISSIONS = {
    // Members
    MEMBER_VIEW: "member.view",
    MEMBER_CREATE: "member.create",
    MEMBER_EDIT: "member.edit",
    MEMBER_DELETE: "member.delete",

    // Finance
    FINANCE_VIEW: "finance.view",
    FINANCE_MANAGE: "finance.manage",

    // Events
    EVENT_VIEW: "event.view",
    EVENT_MANAGE: "event.manage",

    // Settings
    SETTINGS_MANAGE: "settings.manage",

    // System
    SYSTEM_MANAGE: "system.manage", // Super Admin only usually
    AUDIT_VIEW: "audit.view",
};

/**
 * Checks if the current session user has the required permission.
 * Supports both legacy string roles ("ADMIN", "SUPER_ADMIN") and database-backed RBAC.
 */
export async function hasPermission(requiredPermission: string): Promise<boolean> {
    const session = await auth();

    if (!session?.user) {
        return false;
    }

    const { role, id: userId } = session.user as any;

    // 1. Super Admin Bypass (Fast Path)
    if (role === "SUPER_ADMIN") return true;

    // 2. Fetch User with Role & Permissions
    // We fetch this fresh to ensure permissions are up to date
    const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
            userRole: {
                include: {
                    permissions: {
                        include: {
                            permission: true
                        }
                    }
                }
            }
        }
    });

    if (!user) return false;

    // 3. Fallback for Legacy "ADMIN" Role (if no DB role assigned)
    if (user.role === "ADMIN" && !user.userRole) {
        // Admins can do everything EXCEPT System Management
        if (requiredPermission === PERMISSIONS.SYSTEM_MANAGE) return false;
        return true;
    }

    // 4. Check DB-backed Permissions
    if (user.userRole) {
        // Check if role has the specific permission or a wildcard "*"
        const hasPerm = user.userRole.permissions.some(
            (rp) => rp.permission.action === requiredPermission || rp.permission.action === "*"
        );
        if (hasPerm) return true;
    }

    return false;
}

/**
 * Server-side check that throws an error if permission is denied.
 * Useful for Server Actions.
 */
export async function requirePermission(permission: string) {
    const isAllowed = await hasPermission(permission);
    if (!isAllowed) {
        throw new Error(`Unauthorized: Missing permission ${permission}`);
    }
}

/**
 * Fetches all permissions for a given user ID.
 * Returns an array of permission action strings (e.g. ["finance.view", "member.create"]).
 */
export async function getUserPermissions(userId: string): Promise<string[]> {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
            role: true,
            userRole: {
                select: {
                    permissions: {
                        select: {
                            permission: {
                                select: {
                                    action: true
                                }
                            }
                        }
                    }
                }
            }
        }
    });

    if (!user) return [];

    const permissions = new Set<string>();

    // 1. Super Admin gets everything (conceptually, but for UI we might want explicit list or handle wildcard)
    // For UI purposes, we might just return a special ["*"] or handle it in the component.
    if (user.role === "SUPER_ADMIN") {
        return ["*"];
    }

    // 2. Legacy Admin
    if (user.role === "ADMIN" && !user.userRole) {
        // Return all EXCEPT system manage
        Object.values(PERMISSIONS).forEach(p => {
            if (p !== PERMISSIONS.SYSTEM_MANAGE) permissions.add(p);
        });
    }

    // 3. RBAC
    if (user.userRole) {
        user.userRole.permissions.forEach(rp => {
            permissions.add(rp.permission.action);
        });
    }

    return Array.from(permissions);
}
