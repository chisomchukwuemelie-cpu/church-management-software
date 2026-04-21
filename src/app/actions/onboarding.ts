"use server";

import { prisma } from "@/lib/prisma";
import { TermiiProvider } from "@/lib/sms/termii";
import { randomUUID } from "crypto";
import bcrypt from "bcryptjs";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://yourchurch.app";

// ──────────────────────────────────────────────────────────────────────────────
// Helpers
// ──────────────────────────────────────────────────────────────────────────────

/** Get the active Termii provider for a tenant (falls back to env vars) */
async function getTermii(tenantId: string) {
    const settings = await prisma.settings.findUnique({ where: { tenantId } });
    return new TermiiProvider(
        (settings as any)?.termiiApiKey || process.env.TERMII_API_KEY,
        (settings as any)?.termiiSenderId || process.env.TERMII_SENDER_ID
    );
}

/** Generate a 7-day onboarding token for a member */
async function createToken(memberId: string, tenantId: string) {
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    // Revoke any existing unused tokens for this member first
    await prisma.onboardingToken.updateMany({
        where: { memberId, used: false },
        data: { used: true }
    });

    return prisma.onboardingToken.create({
        data: { memberId, tenantId, expiresAt }
    });
}

// ──────────────────────────────────────────────────────────────────────────────
// Public: Token Validation (used by the self-reg page)
// ──────────────────────────────────────────────────────────────────────────────

export async function validateOnboardingToken(token: string) {
    const record = await prisma.onboardingToken.findUnique({
        where: { token },
        include: {
            member: {
                include: {
                    tenant: { select: { id: true, name: true, logo: true } },
                    departmentMembers: { include: { department: { select: { id: true, name: true } } } }
                }
            }
        }
    });

    if (!record) return { valid: false, error: "Invalid link" };
    if (record.used) return { valid: false, error: "This link has already been used" };
    if (record.expiresAt < new Date()) return { valid: false, error: "This link has expired. Please contact your church." };

    return { valid: true, member: record.member, tokenId: record.id };
}

// ──────────────────────────────────────────────────────────────────────────────
// Public: Complete Onboarding (self-reg form submit)
// ──────────────────────────────────────────────────────────────────────────────

export async function completeOnboarding(token: string, data: {
    middleName?: string;
    dob?: string;
    gender?: string;
    maritalStatus?: string;
    address?: string;
    city?: string;
    state?: string;
    occupation?: string;
    email?: string;
    role?: string;
}) {
    const record = await prisma.onboardingToken.findUnique({
        where: { token },
        include: { member: true }
    });

    if (!record || record.used || record.expiresAt < new Date()) {
        return { success: false, error: "Invalid or expired token" };
    }

    // Update the member profile
    const updatedMember = await prisma.member.update({
        where: { id: record.memberId },
        data: {
            ...(data.middleName && { middleName: data.middleName }),
            ...(data.dob && { dob: new Date(data.dob) }),
            ...(data.gender && { gender: data.gender }),
            ...(data.maritalStatus && { maritalStatus: data.maritalStatus }),
            ...(data.address && { address: data.address }),
            ...(data.city && { city: data.city }),
            ...(data.state && { state: data.state }),
            ...(data.occupation && { occupation: data.occupation }),
            ...(data.email && { email: data.email }),
            ...(data.role && { role: data.role }),
        }
    });

    // Mark token as used
    await prisma.onboardingToken.update({ where: { token }, data: { used: true } });

    return { success: true, memberId: updatedMember.id, memberCode: updatedMember.memberCode };
}

// ──────────────────────────────────────────────────────────────────────────────
// Public: Generate a /connect/[token] link for a member
// ──────────────────────────────────────────────────────────────────────────────

export async function generateConnectLink(memberId: string, tenantId: string) {
    const tokenRecord = await createToken(memberId, tenantId);
    return `${APP_URL}/connect/${tokenRecord.token}`;
}

// ──────────────────────────────────────────────────────────────────────────────
// Core: Send the First-Timer Welcome SMS
// Includes: self-registration link + app download link + church community link
// ──────────────────────────────────────────────────────────────────────────────

export async function sendFirstTimerWelcomeSms(memberId: string, tenantId: string) {
    try {
        const [member, settings, tenant] = await Promise.all([
            prisma.member.findUnique({
                where: { id: memberId },
                include: { departmentMembers: { include: { department: true } } }
            }),
            prisma.settings.findUnique({ where: { tenantId } }),
            prisma.tenant.findUnique({ where: { id: tenantId }, select: { name: true } })
        ]);

        if (!member?.phone) return { success: false, error: "No phone number" };

        const tokenRecord = await createToken(memberId, tenantId);
        const selfRegLink = `${APP_URL}/register/${tokenRecord.token}`;
        const connectLink = `${APP_URL}/connect/${tokenRecord.token}`;
        const appLink = (settings as any)?.appDownloadUrl || `${APP_URL}/app`;
        const churchName = tenant?.name || "your church";

        const message = `Welcome to ${churchName}, ${member.firstName}! 🎉

We are so thrilled and honored to have you worship with us today. You are loved, valued, and welcome here!

To help us serve you better and get your digital membership card, please take 30 seconds to complete your profile:
👉 ${selfRegLink}

📱 Join your community groups:
${connectLink}

Download our church app:
${appLink}

God bless you!`;

        const termii = await getTermii(tenantId);
        const result = await termii.send({ to: member.phone, message });

        // Log the communication
        await prisma.communicationRecord.create({
            data: {
                type: "SMS",
                recipient: member.phone,
                memberId: member.id,
                tenantId,
                status: result.success ? "SENT" : "FAILED",
                error: result.success ? null : result.error
            }
        });

        return result;
    } catch (error: any) {
        console.error("sendFirstTimerWelcomeSms error:", error);
        return { success: false, error: error.message };
    }
}

// ──────────────────────────────────────────────────────────────────────────────
// Core: Send Existing Member Welcome SMS
// Used when an Admin manually adds an existing member to the system
// ──────────────────────────────────────────────────────────────────────────────

export async function sendExistingMemberWelcomeSms(memberId: string, tenantId: string) {
    try {
        const [member, settings, tenant] = await Promise.all([
            prisma.member.findUnique({
                where: { id: memberId },
            }),
            prisma.settings.findUnique({ where: { tenantId } }),
            prisma.tenant.findUnique({ where: { id: tenantId }, select: { name: true } })
        ]);

        if (!member?.phone) return { success: false, error: "No phone number" };

        const tokenRecord = await createToken(memberId, tenantId);
        const connectLink = `${APP_URL}/connect/${tokenRecord.token}`;
        const appLink = (settings as any)?.appDownloadUrl || `${APP_URL}/app`;
        const churchName = tenant?.name || "your church";

        const message = `Hello ${member.firstName}! 👋\n\nYour profile has been added to the new ${churchName} digital portal. We're excited to have you onboard!\n\n📱 To join your respective WhatsApp community groups, tap here:\n${connectLink}\n\nDownload our church app:\n${appLink}\n\nGod bless you!`;

        const termii = await getTermii(tenantId);
        const result = await termii.send({ to: member.phone, message });

        // Log the communication
        await prisma.communicationRecord.create({
            data: {
                type: "SMS",
                recipient: member.phone,
                memberId: member.id,
                tenantId,
                status: result.success ? "SENT" : "FAILED",
                error: result.success ? null : result.error
            }
        });

        return result;
    } catch (error: any) {
        console.error("sendExistingMemberWelcomeSms error:", error);
        return { success: false, error: error.message };
    }
}

// ──────────────────────────────────────────────────────────────────────────────
// Core: Send Login Credentials SMS
// Called when a member is officially added to the church directory
// Creates a User account with a temporary password
// ──────────────────────────────────────────────────────────────────────────────

export async function sendMemberLoginSms(memberId: string, tenantId: string) {
    try {
        const member = await prisma.member.findUnique({
            where: { id: memberId },
            include: { tenant: { select: { name: true } } }
        });

        if (!member?.phone) return { success: false, error: "No phone number" };
        if (!member.email) return { success: false, error: "No email for account creation" };

        const churchName = member.tenant?.name || "your church";
        const loginUrl = `${APP_URL}/login`;

        // Check if a User account already exists for this email
        const existingUser = await prisma.user.findUnique({ where: { email: member.email } });

        let tempPassword: string | null = null;

        if (!existingUser) {
            // Generate a readable temporary password: e.g., Church@1234
            tempPassword = `Church@${Math.floor(1000 + Math.random() * 9000)}`;
            const passwordHash = await bcrypt.hash(tempPassword, 12);

            await prisma.user.create({
                data: {
                    name: `${member.firstName} ${member.lastName}`,
                    email: member.email,
                    passwordHash,
                    role: "USER",
                    tenantId
                }
            });
        }

        let message: string;
        if (tempPassword) {
            message = `Hi ${member.firstName}, welcome to ${churchName}! 🎊

Your church membership has been confirmed. Here are your login details:

📧 Email: ${member.email}
🔑 Temp Password: ${tempPassword}

Login here: ${loginUrl}

Please change your password after first login. Member ID: ${member.memberCode}`;
        } else {
            // Account already existed — just send login reminder
            message = `Hi ${member.firstName}, your ${churchName} membership has been confirmed! 🎊

Login to your member portal: ${loginUrl}
Member ID: ${member.memberCode}`;
        }

        const termii = await getTermii(tenantId);
        const result = await termii.send({ to: member.phone, message });

        await prisma.communicationRecord.create({
            data: {
                type: "SMS",
                recipient: member.phone,
                memberId: member.id,
                tenantId,
                status: result.success ? "SENT" : "FAILED",
                error: result.success ? null : result.error
            }
        });

        return result;
    } catch (error: any) {
        console.error("sendMemberLoginSms error:", error);
        return { success: false, error: error.message };
    }
}

// ──────────────────────────────────────────────────────────────────────────────
// Core: Send Membership Card SMS
// Called after card is generated, sends a link
// ──────────────────────────────────────────────────────────────────────────────

export async function sendMembershipCardSms(memberId: string, tenantId: string) {
    try {
        const member = await prisma.member.findUnique({
            where: { id: memberId },
            include: { tenant: { select: { name: true } } }
        });

        if (!member?.phone) return { success: false, error: "No phone number" };

        // Create a fresh token just for card access (can reuse onboarding token mechanism)
        const tokenRecord = await createToken(memberId, tenantId);
        const cardLink = `${APP_URL}/api/members/${memberId}/card?token=${tokenRecord.token}`;
        const churchName = member.tenant?.name || "your church";

        const message = `Hi ${member.firstName}, your ${churchName} membership card is ready! 🪪

Download your digital card here:
👉 ${cardLink}

Member ID: ${member.memberCode}
Keep this safe — you can use it to check in on Sundays.`;

        const termii = await getTermii(tenantId);
        const result = await termii.send({ to: member.phone, message });

        await prisma.communicationRecord.create({
            data: {
                type: "SMS",
                recipient: member.phone,
                memberId: member.id,
                tenantId,
                status: result.success ? "SENT" : "FAILED",
                error: result.success ? null : result.error
            }
        });

        return result;
    } catch (error: any) {
        console.error("sendMembershipCardSms error:", error);
        return { success: false, error: error.message };
    }
}

// ──────────────────────────────────────────────────────────────────────────────
// Admin Action: Manually trigger onboarding SMS for an existing member
// ──────────────────────────────────────────────────────────────────────────────

export async function triggerOnboardingSmsForMember(memberId: string, tenantId: string, type: "WELCOME" | "LOGIN" | "CARD" | "EXISTING") {
    if (type === "WELCOME") return sendFirstTimerWelcomeSms(memberId, tenantId);
    if (type === "EXISTING") return sendExistingMemberWelcomeSms(memberId, tenantId);
    if (type === "LOGIN") return sendMemberLoginSms(memberId, tenantId);
    if (type === "CARD") return sendMembershipCardSms(memberId, tenantId);
}
