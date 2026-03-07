import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

export async function GET() {
    const session = await auth();
    if (!session) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    try {
        const tenantId = (session.user as any).tenantId;

        // 1. GET Settings for current tenant
        let settings = await prisma.settings.findFirst({
            where: { tenantId }
        });

        if (!settings) {
            // Default initialization if missing
            settings = await prisma.settings.create({
                data: {
                    tenantId,
                    firstName: session.user?.name?.split(' ')[0] || "Admin",
                    lastName: session.user?.name?.split(' ')[1] || "",
                    email: session.user?.email || "",
                    bio: "Welcome to your Church OS.",
                    emailDigest: true,
                    newMemberAlerts: true,
                    eventReminders: false,
                    systemUpdates: true,
                    darkMode: false,
                },
            });
        }

        return NextResponse.json(settings);
    } catch (error) {
        console.error("Error fetching settings:", error);
        return NextResponse.json({ error: "Failed to fetch settings" }, { status: 500 });
    }
}

export async function POST(req: Request) {
    const session = await auth();
    if (!session) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const tenantId = (session.user as any).tenantId;
        const body = await req.json();
        const {
            firstName, lastName, bio, email,
            emailDigest, newMemberAlerts, eventReminders, systemUpdates,
            darkMode, currency, // Added currency
            facebook, instagram, youtube, twitter, whatsapp
        } = body;

        const existing = await prisma.settings.findFirst({
            where: { tenantId }
        });

        let settings;
        if (existing) {
            settings = await prisma.settings.update({
                where: { id: existing.id },
                data: {
                    firstName, lastName, bio, email,
                    emailDigest, newMemberAlerts, eventReminders, systemUpdates,
                    darkMode, currency, // Added currency
                    facebook, instagram, youtube, twitter, whatsapp
                },
            });
        } else {
            settings = await prisma.settings.create({
                data: {
                    tenantId,
                    firstName, lastName, bio, email,
                    emailDigest, newMemberAlerts, eventReminders, systemUpdates,
                    darkMode, currency, // Added currency
                    facebook, instagram, youtube, twitter, whatsapp
                },
            });
        }

        return NextResponse.json(settings);
    } catch (error) {
        console.error("Error updating settings:", error);
        return NextResponse.json({ error: "Failed to update settings" }, { status: 500 });
    }
}
