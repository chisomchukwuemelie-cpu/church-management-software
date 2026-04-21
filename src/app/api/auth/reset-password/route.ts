import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcrypt";

export async function POST(req: NextRequest) {
    try {
        const { token, newPassword } = await req.json();

        if (!token || !newPassword || newPassword.length < 8) {
            return NextResponse.json({ error: "Invalid token or password too short. Must be 8 characters." }, { status: 400 });
        }

        // Find valid unexpired token
        const resetToken = await prisma.passwordResetToken.findUnique({
            where: { token },
            include: { user: true }
        });

        if (!resetToken || resetToken.expiresAt < new Date()) {
            return NextResponse.json({ error: "This password reset link is invalid or has expired." }, { status: 400 });
        }

        // Hash new password
        const passwordHash = await bcrypt.hash(newPassword, 10);

        // Update user & delete token atomically
        await prisma.$transaction([
            prisma.user.update({
                where: { id: resetToken.userId },
                data: { passwordHash }
            }),
            prisma.passwordResetToken.delete({
                where: { id: resetToken.id }
            })
        ]);

        return NextResponse.json({ success: true, message: "Password updated successfully" });
    } catch (error) {
        console.error("[reset-password-api]", error);
        return NextResponse.json({ error: "Internal server error." }, { status: 500 });
    }
}
