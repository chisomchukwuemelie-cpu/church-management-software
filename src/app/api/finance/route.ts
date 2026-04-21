import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth, rateLimit, sanitizeString } from "@/lib/api-security";

export async function GET(req: Request) {
    const ip = req.headers.get("x-forwarded-for") ?? "unknown";
    const rl = rateLimit(`finance-get:${ip}`, 60, 60_000);
    if (rl) return rl;

    const authResult = await withAuth(req);
    if (!authResult.ok) return authResult.response;
    const { tenantId } = authResult;

    const { searchParams } = new URL(req.url);
    const type = sanitizeString(searchParams.get("type") ?? "", 20);
    const limitRaw = parseInt(searchParams.get("limit") ?? "100");
    const limit = Math.min(Math.max(1, isNaN(limitRaw) ? 100 : limitRaw), 500);

    try {
        const where: any = { tenantId };
        if (type) where.type = type;

        const [transactions, summary] = await Promise.all([
            prisma.transaction.findMany({
                where,
                orderBy: { date: "desc" },
                take: limit,
                include: { member: { select: { firstName: true, lastName: true } } }
            }),
            prisma.transaction.groupBy({
                by: ["type"],
                where: { tenantId },
                _sum: { amount: true },
            })
        ]);

        const income = summary.filter((s) => s.type !== "EXPENSE").reduce((a, s) => a + (s._sum.amount ?? 0), 0);
        const expense = summary.filter((s) => s.type === "EXPENSE").reduce((a, s) => a + (s._sum.amount ?? 0), 0);

        return NextResponse.json({ transactions, summary: { income, expense, balance: income - expense } });
    } catch {
        return NextResponse.json({ error: "Failed to fetch transactions" }, { status: 500 });
    }
}

export async function POST(req: Request) {
    const ip = req.headers.get("x-forwarded-for") ?? "unknown";
    const rl = rateLimit(`finance-post:${ip}`, 30, 60_000);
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

    const { amount, type, description, date, paymentMethod, memberId } = body;
    const parsedAmount = parseFloat(amount);

    if (!amount || isNaN(parsedAmount) || parsedAmount <= 0) {
        return NextResponse.json({ error: "Invalid amount" }, { status: 400 });
    }
    if (!type || !date) {
        return NextResponse.json({ error: "type and date are required" }, { status: 400 });
    }

    try {
        const transaction = await prisma.transaction.create({
            data: {
                amount: parsedAmount,
                type: sanitizeString(type, 20),
                paymentMethod: sanitizeString(paymentMethod ?? "CASH", 20),
                description: sanitizeString(description ?? "", 500),
                date: new Date(date),
                memberId: memberId || null,
                tenantId, // ← scoped to tenant
            }
        });

        return NextResponse.json(transaction);
    } catch {
        return NextResponse.json({ error: "Failed to create transaction" }, { status: 500 });
    }
}
