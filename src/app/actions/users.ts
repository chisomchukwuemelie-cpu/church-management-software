
"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import bcrypt from "bcryptjs";

// --- Types ---

export interface UserWithRole {
    id: string;
    name: string | null;
    email: string;
    role: string; // Legacy
    roleId: string | null;
    userRole: {
        id: string;
        name: string;
    } | null;
    createdAt: Date;
}

const CreateUserSchema = z.object({
    name: z.string().min(1, "Name is required"),
    email: z.string().email("Invalid email"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    roleId: z.string().optional(), // Optional, falls back to legacy USER or similar
});

const UpdateUserSchema = z.object({
    name: z.string().min(1, "Name is required"),
    email: z.string().email("Invalid email"),
    roleId: z.string().optional(),
    password: z.string().optional(), // Optional for updates
});

// --- Actions ---

export async function getUsers() {
    const session = await auth();
    if (!session?.user?.tenantId) return [];

    const users = await prisma.user.findMany({
        where: { tenantId: session.user.tenantId },
        select: {
            id: true,
            name: true,
            email: true,
            role: true,
            roleId: true,
            userRole: {
                select: { id: true, name: true }
            },
            createdAt: true
        },
        orderBy: { createdAt: 'desc' }
    });

    return users;
}

export async function createUser(data: z.infer<typeof CreateUserSchema>) {
    const session = await auth();
    if (!session?.user?.tenantId) return { success: false, error: "Unauthorized" };

    const parsed = CreateUserSchema.safeParse(data);
    if (!parsed.success) return { success: false, error: parsed.error.issues[0].message };

    const { name, email, password, roleId } = parsed.data;
    const tenantId = session.user.tenantId;

    try {
        // Check duplication
        const existing = await prisma.user.findUnique({ where: { email } });
        if (existing) return { success: false, error: "Email already in use" };

        const passwordHash = await bcrypt.hash(password, 10);

        await prisma.user.create({
            data: {
                name,
                email,
                passwordHash,
                tenantId,
                role: "USER", // Default legacy role
                roleId: roleId || undefined,
            }
        });

        revalidatePath("/admin/settings/users");
        return { success: true };
    } catch (error) {
        console.error("Create User Error:", error);
        return { success: false, error: "Failed to create user" };
    }
}

export async function updateUser(id: string, data: z.infer<typeof UpdateUserSchema>) {
    const session = await auth();
    if (!session?.user?.tenantId) return { success: false, error: "Unauthorized" };

    const parsed = UpdateUserSchema.safeParse(data);
    if (!parsed.success) return { success: false, error: parsed.error.issues[0].message };

    const { name, email, roleId, password } = parsed.data;
    const tenantId = session.user.tenantId;

    try {
        const user = await prisma.user.findUnique({ where: { id, tenantId } });
        if (!user) return { success: false, error: "User not found" };

        const updateData: any = {
            name,
            email,
            roleId: roleId || null // Allow clearing role
        };

        if (password && password.trim().length > 0) {
            updateData.passwordHash = await bcrypt.hash(password, 10);
        }

        await prisma.user.update({
            where: { id },
            data: updateData
        });

        revalidatePath("/admin/settings/users");
        return { success: true };
    } catch (error) {
        console.error("Update User Error:", error);
        return { success: false, error: "Failed to update user" };
    }
}

export async function deleteUser(id: string) {
    const session = await auth();
    if (!session?.user?.tenantId) return { success: false, error: "Unauthorized" };
    const tenantId = session.user.tenantId;

    // Prevent deleting yourself
    if (id === session.user.id) return { success: false, error: "Cannot delete your own account" };

    try {
        const user = await prisma.user.findUnique({ where: { id, tenantId } });
        if (!user) return { success: false, error: "User not found" };

        await prisma.user.delete({ where: { id } });
        revalidatePath("/admin/settings/users");
        return { success: true };
    } catch (error) {
        console.error("Delete User Error:", error);
        return { success: false, error: "Failed to delete user" };
    }
}
