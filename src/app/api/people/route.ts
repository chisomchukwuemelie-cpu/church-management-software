import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth, rateLimit, sanitizeString } from "@/lib/api-security";

export async function GET(req: Request) {
    const ip = req.headers.get("x-forwarded-for") ?? "unknown";
    const rl = rateLimit(`people-get:${ip}`, 60, 60_000);
    if (rl) return rl;

    const authResult = await withAuth(req);
    if (!authResult.ok) return authResult.response;
    const { tenantId } = authResult;

    try {
        const members = await prisma.member.findMany({
            where: { tenantId }, // ← TENANT ISOLATION
            include: {
                departmentMembers: { include: { department: true } }
            },
            orderBy: { lastName: "asc" }
        });
        return NextResponse.json(members);
    } catch {
        return NextResponse.json({ error: "Failed to fetch members" }, { status: 500 });
    }
}

export async function POST(req: Request) {
    const ip = req.headers.get("x-forwarded-for") ?? "unknown";
    const rl = rateLimit(`people-post:${ip}`, 30, 60_000);
    if (rl) return rl;

    const authResult = await withAuth(req);
    if (!authResult.ok) return authResult.response;
    const { tenantId } = authResult;

    let body: any;
    try {
        body = await req.json();
    } catch {
        return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
    }

    const firstName = sanitizeString(body.firstName, 80);
    const lastName = sanitizeString(body.lastName, 80);
    const email = sanitizeString(body.email ?? "", 200);
    const phone = sanitizeString(body.phone ?? "", 30);
    const address = sanitizeString(body.address ?? "", 400);
    const status = sanitizeString(body.status ?? "VISITOR", 20);
    const departmentIds: string[] = Array.isArray(body.departmentIds) ? body.departmentIds.map((d: unknown) => String(d).slice(0, 40)) : [];

    if (!firstName || !lastName) {
        return NextResponse.json({ error: "firstName and lastName are required" }, { status: 400 });
    }

    try {
        const member = await prisma.member.create({
            data: {
                firstName,
                lastName,
                email: email || null,
                phone: phone || "",
                address: address || null,
                status: status || "VISITOR",
                tenantId, // ← scoped to tenant
                departmentMembers: departmentIds.length > 0 ? {
                    create: departmentIds.map((deptId) => ({ departmentId: deptId }))
                } : undefined
            },
            include: { departmentMembers: true }
        });

        return NextResponse.json(member);
    } catch (error: any) {
        if (error?.code === "P2002") {
            return NextResponse.json({ error: "A member with this email already exists" }, { status: 409 });
        }
        return NextResponse.json({ error: "Failed to create member" }, { status: 500 });
    }
}
