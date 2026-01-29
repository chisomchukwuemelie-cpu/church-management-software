import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

export async function GET() {
    const session = await auth();
    if (!session) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    try {
        let settings = await prisma.settings.findFirst();

        if (!settings) {
            settings = await prisma.settings.create({
                data: {
                    firstName: "Lumina",
                    lastName: "Admin",
                    email: "admin@lumina.org",
                    bio: "Welcome to Lumina Church OS.",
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
        const body = await req.json();
        const {
            firstName, lastName, bio, email,
            emailDigest, newMemberAlerts, eventReminders, systemUpdates,
            darkMode,
            facebook, instagram, youtube, twitter, whatsapp
        } = body;

        // Find the first record to update, or create if missing (though GET should handle creation)
        const existing = await prisma.settings.findFirst();

        let settings;
        if (existing) {
            settings = await prisma.settings.update({
                where: { id: existing.id },
                data: {
                    firstName, lastName, bio, email,
                    emailDigest, newMemberAlerts, eventReminders, systemUpdates,
                    darkMode,
                    facebook, instagram, youtube, twitter, whatsapp
                },
            });
        } else {
            settings = await prisma.settings.create({
                data: {
                    firstName, lastName, bio, email,
                    emailDigest, newMemberAlerts, eventReminders, systemUpdates,
                    darkMode,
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
