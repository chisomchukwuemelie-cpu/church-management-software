import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { withAuth, rateLimit, sanitizeString, requireFields } from "@/lib/api-security";

// GET /api/v1/units — returns departments+homecells scoped to the authenticated tenant
export async function GET(request: Request) {
    const ip = request.headers.get("x-forwarded-for") ?? "unknown";
    const rl = rateLimit(`v1-units-get:${ip}`, 60, 60_000);
    if (rl) return rl;

    const authResult = await withAuth(request);
    if (!authResult.ok) return authResult.response;
    const { tenantId } = authResult;

    try {
        const { searchParams } = new URL(request.url);
        const type = searchParams.get("type");

        let data: any = {};

        if (!type || type === "departments") {
            data.departments = await prisma.department.findMany({
                where: { tenantId },
                include: { _count: { select: { members: true } } }
            });
        }

        if (!type || type === "homecells") {
            data.homecells = await prisma.homeCell.findMany({
                where: { tenantId },
                include: { _count: { select: { members: true } } }
            });
        }

        return NextResponse.json({ success: true, data });
    } catch {
        return NextResponse.json({ success: false, error: "Failed to fetch units" }, { status: 500 });
    }
}

// POST /api/v1/units — creates a department or homecell under the authenticated tenant
export async function POST(request: Request) {
    const ip = request.headers.get("x-forwarded-for") ?? "unknown";
    const rl = rateLimit(`v1-units-post:${ip}`, 20, 60_000);
    if (rl) return rl;

    const authResult = await withAuth(request);
    if (!authResult.ok) return authResult.response;
    const { tenantId } = authResult;

    let body: any;
    try {
        body = await request.json();
    } catch {
        return NextResponse.json({ success: false, error: "Invalid JSON" }, { status: 400 });
    }

    const name = sanitizeString(body.name, 120);
    const type = sanitizeString(body.type, 20);
    const description = sanitizeString(body.description ?? "", 500);
    const address = sanitizeString(body.address ?? "", 300);

    const validation = requireFields({ name, type }, ["name", "type"]);
    if (!validation.valid) return validation.response;

    try {
        let result;
        if (type === "department") {
            result = await prisma.department.create({
                data: { name, description, tenantId }
            });
        } else if (type === "homecell") {
            result = await prisma.homeCell.create({
                data: { name, address, tenantId }
            });
        } else {
            return NextResponse.json({ success: false, error: "Invalid type. Use 'department' or 'homecell'." }, { status: 400 });
        }

        return NextResponse.json({ success: true, data: result });
    } catch {
        return NextResponse.json({ success: false, error: "Failed to create unit" }, { status: 500 });
    }
}
