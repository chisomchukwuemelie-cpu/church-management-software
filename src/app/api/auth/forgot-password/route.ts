import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import crypto from "crypto";
import { sendPasswordResetEmail } from "@/lib/email";

export async function POST(req: NextRequest) {
    try {
        const { email } = await req.json();

        if (!email || typeof email !== "string") {
            return NextResponse.json({ error: "Email is required." }, { status: 400 });
        }

        // Find user — always return 200 to prevent email enumeration
        const user = await prisma.user.findUnique({ where: { email: email.toLowerCase().trim() } });

        if (user) {
            // Generate a secure token
            const token = crypto.randomBytes(32).toString("hex");
            const expiresAt = new Date(Date.now() + 1000 * 60 * 60); // 1 hour

            // Store the token (upsert so re-requests replace the old token)
            await prisma.passwordResetToken.upsert({
                where: { userId: user.id },
                update: { token, expiresAt },
                create: { userId: user.id, token, expiresAt },
            });

            // Send the password reset email
            const sent = await sendPasswordResetEmail(user.email, token);
            if (!sent) {
                console.warn("[forgot-password] Email delivery failed or SMTP not configured for:", user.email);
            }
        }

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("[forgot-password]", error);
        return NextResponse.json({ error: "Internal server error." }, { status: 500 });
    }
}

