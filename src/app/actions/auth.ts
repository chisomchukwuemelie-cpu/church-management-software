"use server";

import { prisma } from "@/lib/prisma";
import { hash } from "bcryptjs";
import { redirect } from "next/navigation";

export async function registerUser(formData: FormData) {
    const firstName = formData.get("firstName") as string;
    const lastName = formData.get("lastName") as string;
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    if (!email || !password || !firstName || !lastName) {
        return { success: false, error: "Missing required fields" };
    }

    try {
        // 1. Check if user exists
        const existingUser = await prisma.user.findUnique({
            where: { email }
        });

        if (existingUser) {
            return { success: false, error: "User already exists" };
        }

        // 2. Hash password
        const passwordHash = await hash(password, 12);

        // 3. Create User
        const user = await prisma.user.create({
            data: {
                name: `${firstName} ${lastName}`,
                email,
                passwordHash,
                role: "USER"
            }
        });

        // 4. Create Member Profile (Linked by email for now, logic can be improved to strict ID link later)
        // Check if member exists by email to avoid dupe
        const existingMember = await prisma.member.findUnique({
            where: { email }
        });

        if (!existingMember) {
            await prisma.member.create({
                data: {
                    firstName,
                    lastName,
                    email,
                    status: "MEMBER",
                    joinedAt: new Date()
                }
            });
        }

        return { success: true };

    } catch (error) {
        console.error("Registration error:", error);
        return { success: false, error: "Registration failed" };
    }
}

export async function registerAdmin(formData: FormData) {
    const firstName = formData.get("firstName") as string;
    const lastName = formData.get("lastName") as string;
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    const churchName = formData.get("churchName") as string;

    if (!email || !password || !firstName || !lastName || !churchName) {
        return { success: false, error: "Missing required fields" };
    }

    try {
        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser) return { success: false, error: "User already exists" };

        const passwordHash = await hash(password, 12);

        // Create User with ADMIN role
        const user = await prisma.user.create({
            data: {
                name: `${firstName} ${lastName}`,
                email,
                passwordHash,
                role: "ADMIN"
            }
        });

        // Create Admin Profile (Optional: If admins are also members)
        // For now, we assume Admins interact via /admin mainly, but can have a member profile too
        await prisma.member.create({
            data: {
                firstName,
                lastName,
                email,
                status: "LEADER", // Auto-mark as Leader
                joinedAt: new Date(),
                notes: `Admin for ${churchName}`
            }
        });

        // TODO: Create Organization/Church record if we were multi-tenant
        // For now, this is a single-tenant instance, so they just become THE admin.

        return { success: true };
    } catch (error) {
        console.error("Admin Registration error:", error);
        return { success: false, error: "Registration failed" };
    }
}
