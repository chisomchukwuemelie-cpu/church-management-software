
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { headers } from "next/headers";

export type AuditAction = 'CREATE' | 'UPDATE' | 'DELETE' | 'LOGIN' | 'ERROR' | 'VIEW' | 'EXPORT';

interface AuditLogParams {
    action: AuditAction;
    entity: string;
    entityId?: string;
    details?: any;
    actorId?: string;
    actorName?: string;
    tenantId?: string;
}

/**
 * Records an audit log entry for a specific action.
 * Automatically attempts to resolve the current user if actorId is not provided.
 */
export async function logAudit(params: AuditLogParams) {
    try {
        let { actorId, actorName, tenantId } = params;

        // If context is missing, try to resolve from session
        if (!actorId || !tenantId) {
            const session = await auth();
            if (session?.user) {
                if (!actorId) actorId = session.user.id;
                if (!actorName) actorName = session.user.name || session.user.email || "Unknown";
                if (!tenantId) tenantId = session.user.tenantId || undefined;
            }
        }

        // Get request metadata (IP, User Agent)
        const headersList = await headers();
        const ipAddress = headersList.get("x-forwarded-for") || "unknown";
        const userAgent = headersList.get("user-agent") || "unknown";

        await prisma.auditLog.create({
            data: {
                action: params.action,
                entity: params.entity,
                entityId: params.entityId,
                details: params.details ? JSON.stringify(params.details) : undefined,
                ipAddress,
                userAgent,
                actorId,
                actorName,
                tenantId,
            }
        });

    } catch (error) {
        // Fail silently to avoid breaking the main application flow, but log to console
        console.error("AUDIT LOG ERROR:", error);
    }
}
