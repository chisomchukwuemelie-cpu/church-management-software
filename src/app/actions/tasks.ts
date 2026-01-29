"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { auth } from "@/auth";

export async function getTasks(status?: string) {
    const session = await auth();
    if (!session) return [];
    try {
        const where: Prisma.TaskWhereInput = status
            ? { status }
            : { status: { not: "ARCHIVED" } };

        return await prisma.task.findMany({
            where,
            orderBy: [
                { priority: "desc" }, // HIGH first
                { dueDate: "asc" },   // Soonest first
                { createdAt: "desc" }
            ]
        });
    } catch (error) {
        console.error("Failed to fetch tasks:", error);
        return [];
    }
}

export async function createTask(data: {
    title: string;
    description?: string;
    priority: string;
    type: string;
    dueDate?: Date;
}) {
    const session = await auth();
    if (!session) return { success: false, error: "Unauthorized" };

    try {
        await prisma.task.create({
            data: {
                title: data.title,
                description: data.description,
                priority: data.priority,
                type: data.type,
                dueDate: data.dueDate,
                status: "PENDING"
            }
        });
        revalidatePath("/tasks");
        return { success: true };
    } catch (error) {
        console.error("Failed to create task:", error);
        return { success: false, error: "Failed to create task" };
    }
}

export async function updateTask(id: string, data: Prisma.TaskUpdateInput) {
    const session = await auth();
    if (!session) return { success: false, error: "Unauthorized" };

    try {
        await prisma.task.update({
            where: { id },
            data
        });
        revalidatePath("/tasks");
        return { success: true };
    } catch (error) {
        console.error("Failed to update task:", error);
        return { success: false, error: "Failed to update task" };
    }
}

export async function deleteTask(id: string) {
    const session = await auth();
    if (!session) return { success: false, error: "Unauthorized" };

    try {
        await prisma.task.delete({
            where: { id }
        });
        revalidatePath("/tasks");
        return { success: true };
    } catch (error) {
        console.error("Failed to delete task:", error);
        return { success: false, error: "Failed to delete task" };
    }
}
