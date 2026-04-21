import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth, rateLimit, sanitizeString, requireFields } from "@/lib/api-security";
import { consumeSmsUnit, getSmsAvailability } from "@/lib/sms-credits";

// POST /api/sms  — send a broadcast SMS message
export async function POST(req: Request) {
    // Rate limit: 10 broadcasts per tenant per 10 minutes
    const ip = req.headers.get("x-forwarded-for") ?? "unknown";
    const rl = rateLimit(`sms:${ip}`, 10, 10 * 60 * 1000);
    if (rl) return rl;

    const authResult = await withAuth(req);
    if (!authResult.ok) return authResult.response;
    const { tenantId } = authResult;

    let body: any;
    try {
        body = await req.json();
    } catch {
        return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }

    const { recipientType, recipientFilter } = body;
    const messageBody = sanitizeString(body.body, 480); // SMS max

    const validation = requireFields({ recipientType, messageBody }, ["recipientType", "messageBody"]);
    if (!validation.valid) return validation.response;

    const allowed = ["ALL", "DEPARTMENT", "WORKERS", "REGULAR", "BIRTHDAY"];
    if (!allowed.includes(recipientType)) {
        return NextResponse.json({ error: "Invalid recipientType" }, { status: 400 });
    }

    try {
        // Check SMS availability before fetching recipients
        const availability = await getSmsAvailability(tenantId);
        if (!availability.canSend) {
            return NextResponse.json({
                error: "No SMS units available. Please wait for your next credit or upgrade your plan.",
                smsAvailable: 0
            }, { status: 402 });
        }

        let recipientNumbers: string[] = [];

        const baseFilter = { tenantId }; // ← TENANT ISOLATION on every query

        if (recipientType === "ALL") {
            const members = await prisma.member.findMany({ where: baseFilter, select: { phone: true } });
            recipientNumbers = members.map((m) => m.phone).filter(Boolean) as string[];
        } else if (recipientType === "DEPARTMENT" && recipientFilter) {
            const members = await prisma.departmentMember.findMany({
                where: { departmentId: sanitizeString(recipientFilter, 40), member: { tenantId } },
                include: { member: { select: { phone: true } } }
            });
            recipientNumbers = members.map((m) => m.member.phone).filter(Boolean) as string[];
        } else if (recipientType === "WORKERS") {
            const members = await prisma.member.findMany({
                where: { ...baseFilter, status: "WORKER" }, select: { phone: true }
            });
            recipientNumbers = members.map((m) => m.phone).filter(Boolean) as string[];
        } else if (recipientType === "REGULAR") {
            const members = await prisma.member.findMany({
                where: { ...baseFilter, status: "REGULAR" }, select: { phone: true }
            });
            recipientNumbers = members.map((m) => m.phone).filter(Boolean) as string[];
        } else if (recipientType === "BIRTHDAY") {
            const today = new Date();
            const allMembers = await prisma.member.findMany({
                where: baseFilter, select: { phone: true, dob: true }
            });
            recipientNumbers = allMembers
                .filter((m) => {
                    if (!m.dob) return false;
                    const d = new Date(m.dob);
                    return d.getDate() === today.getDate() && d.getMonth() === today.getMonth();
                })
                .map((m) => m.phone).filter(Boolean) as string[];
        }

        if (recipientNumbers.length === 0) {
            return NextResponse.json({ message: "No recipients found", sent: 0 });
        }

        // Consume SMS units (one per recipient)
        const canSend = await consumeSmsUnit(tenantId, recipientNumbers.length);
        if (!canSend) {
            return NextResponse.json({
                error: `Not enough SMS units. Need ${recipientNumbers.length}, available: ${availability.available}.`
            }, { status: 402 });
        }

        // Send
        const { SmsClient } = await import("@/lib/sms/client");
        const smsProvider = await SmsClient.getInstance(tenantId);
        const result = await smsProvider.send(recipientNumbers.join(","), messageBody);

        // Log
        const message = await prisma.message.create({
            data: {
                recipientType,
                recipientFilter: sanitizeString(recipientFilter ?? "", 40) || null,
                recipientCount: recipientNumbers.length,
                body: messageBody,
                status: result.success ? "SENT" : "FAILED",
                tenantId,
            }
        });

        return NextResponse.json({ ...message, smsConsumed: recipientNumbers.length });
    } catch (error) {
        console.error("SMS send error:", error);
        return NextResponse.json({ error: "Failed to send SMS" }, { status: 500 });
    }
}

// GET /api/sms — fetch message history for THIS tenant only
export async function GET(req: Request) {
    const rl = rateLimit(`sms-get:${req.headers.get("x-forwarded-for") ?? "u"}`, 30, 60_000);
    if (rl) return rl;

    const authResult = await withAuth(req);
    if (!authResult.ok) return authResult.response;
    const { tenantId } = authResult;

    try {
        const messages = await prisma.message.findMany({
            where: { tenantId }, // ← TENANT ISOLATION
            orderBy: { sentAt: "desc" },
            take: 50,
        });
        return NextResponse.json(messages);
    } catch {
        return NextResponse.json({ error: "Failed to fetch messages" }, { status: 500 });
    }
}
