"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

export interface DiscipleshipMember {
    id: string;
    name: string;
    stage: string;
    joinedAt: Date;
}

export async function getDiscipleshipPipeline(): Promise<Record<string, DiscipleshipMember[]>> {
    const session = await auth();
    const tenantId = session?.user?.tenantId;
    if (!tenantId) return {};

    const members = await prisma.member.findMany({
        where: { tenantId, status: { not: "ARCHIVED" } }
    });

    // Initialize stages
    const pipeline: Record<string, DiscipleshipMember[]> = {
        "VISITOR": [],
        "CONVERT": [],
        "FOUNDATION": [],
        "BAPTISM": [],
        "WORKER": [],
        "LEADER": []
    };

    members.forEach(m => {
        const item = {
            id: m.id,
            name: `${m.firstName} ${m.lastName}`,
            stage: "VISITOR", // default
            joinedAt: m.joinedAt
        };

        // Determine logical stage based on status
        if (m.status === "LEADER") {
            item.stage = "LEADER";
            pipeline["LEADER"].push(item);
        } else if (m.status === "WORKER") {
            item.stage = "WORKER";
            pipeline["WORKER"].push(item);
        } else if (m.status === "VISITOR") {
            item.stage = "VISITOR";
            pipeline["VISITOR"].push(item);
        } else if (m.status === "CONVERT") {
            item.stage = "CONVERT";
            pipeline["CONVERT"].push(item);
        } else if (m.status === "FOUNDATION") {
            item.stage = "FOUNDATION";
            pipeline["FOUNDATION"].push(item);
        } else if (m.status === "BAPTISM") {
            item.stage = "BAPTISM";
            pipeline["BAPTISM"].push(item);
        } else {
            // Default 
            item.stage = "CONVERT";
            pipeline["CONVERT"].push(item);
        }
    });

    return pipeline;
}

export async function updateDiscipleshipStage(memberId: string, newStage: string) {
    const session = await auth();
    const tenantId = session?.user?.tenantId;
    if (!tenantId) return { success: false };

    let dataToUpdate: any = { status: newStage };

    try {
        await prisma.member.update({
            where: { id: memberId, tenantId },
            data: dataToUpdate
        });
        return { success: true };
    } catch {
        return { success: false };
    }
}
