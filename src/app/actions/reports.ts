"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

// DEPARTMENT REPORTS
export async function getDepartmentReports(departmentId?: string) {
    const where = departmentId ? { departmentId } : {};
    return await prisma.departmentReport.findMany({
        where,
        include: {
            department: true
        },
        orderBy: { date: "desc" }
    });
}

export async function createDepartmentReport(data: {
    departmentId: string;
    title: string;
    content: string;
    metrics?: Record<string, any>; // JSON
    authorId?: string;
}) {
    try {
        await prisma.departmentReport.create({
            data: {
                departmentId: data.departmentId,
                title: data.title,
                content: data.content,
                metrics: data.metrics ? JSON.stringify(data.metrics) : null,
                authorId: data.authorId
            }
        });
        revalidatePath("/reports");
        revalidatePath("/admin/units");
        return { success: true };
    } catch (e) {
        return { success: false, error: "Failed to submit report" };
    }
}

// MEETING REPORTS
export async function getMeetingReports(eventId?: string) {
    const where = eventId ? { eventId } : {};
    return await prisma.meetingReport.findMany({
        where,
        include: {
            event: true
        },
        orderBy: { createdAt: "desc" }
    });
}

export async function createMeetingReport(data: {
    eventId: string;
    summary: string;
    attendanceCount: number;
    decisions?: string;
    actionItems?: string;
}) {
    try {
        await prisma.meetingReport.create({
            data: {
                eventId: data.eventId,
                summary: data.summary,
                attendanceCount: data.attendanceCount,
                decisions: data.decisions,
                actionItems: data.actionItems
            }
        });
        revalidatePath("/events");
        revalidatePath("/reports");
        return { success: true };
    } catch (e) {
        return { success: false, error: "Failed to submit meeting report" };
    }
}

// FOLLOW UPS
export async function getPendingFollowUps() {
    return await prisma.followUp.findMany({
        where: { status: "PENDING" },
        include: {
            member: true
        },
        orderBy: { scheduledFor: "asc" }
    });
}

export async function createFollowUp(data: {
    memberId: string;
    type: string;
    notes?: string;
    scheduledFor?: Date;
    assignedToId?: string;
}) {
    try {
        await prisma.followUp.create({
            data: {
                memberId: data.memberId,
                type: data.type,
                notes: data.notes,
                scheduledFor: data.scheduledFor,
                assignedToId: data.assignedToId,
                status: "PENDING"
            }
        });
        revalidatePath("/admin/people");
        return { success: true };
    } catch (e) {
        return { success: false, error: "Failed to schedule follow up" };
    }
}
