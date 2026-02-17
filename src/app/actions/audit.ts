"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { Prisma } from "@prisma/client";

export async function getAuditLogs({
    page = 1,
    limit = 20,
    entity,
    action
}: {
    page?: number;
    limit?: number;
    entity?: string;
    action?: string;
}) {
    const session = await auth();
    // Use optional chaining carefully; tenantId might be missing on session.user if types aren't perfect yet
    const tenantId = (session?.user as any)?.tenantId;

    if (!tenantId) return { logs: [], total: 0, pages: 0 };

    const where: Prisma.AuditLogWhereInput = {
        tenantId: tenantId,
        entity: entity && entity !== "ALL" ? entity : undefined,
        action: action && action !== "ALL" ? action : undefined,
    };

    const [logs, total] = await Promise.all([
        prisma.auditLog.findMany({
            where,
            orderBy: { createdAt: "desc" },
            skip: (page - 1) * limit,
            take: limit,
        }),
        prisma.auditLog.count({ where })
    ]);

    return {
        logs,
        total,
        pages: Math.ceil(total / limit)
    };
}
