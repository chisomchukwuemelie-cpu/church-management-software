
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get('type');
    const limit = searchParams.get('limit');

    try {
        const where = type ? { type } : {};

        const transactions = await prisma.transaction.findMany({
            where,
            orderBy: { date: 'desc' },
            take: limit ? parseInt(limit) : undefined,
            include: {
                member: {
                    select: {
                        firstName: true,
                        lastName: true
                    }
                }
            }
        });

        // Calculate summary
        // In a real app, you might want to aggregate explicitly or cache this
        const allTransactions = await prisma.transaction.findMany();
        const income = allTransactions
            .filter(t => t.type !== 'EXPENSE')
            .reduce((sum, t) => sum + t.amount, 0);

        const expense = allTransactions
            .filter(t => t.type === 'EXPENSE')
            .reduce((sum, t) => sum + t.amount, 0);

        const summary = {
            income,
            expense,
            balance: income - expense
        };

        return NextResponse.json({ transactions, summary });
    } catch (error) {
        console.error("Error fetching transactions:", error);
        return NextResponse.json({ error: 'Failed to fetch transactions' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { amount, type, description, date, paymentMethod, memberId } = body;

        const transaction = await prisma.transaction.create({
            data: {
                amount: parseFloat(amount),
                type,
                paymentMethod: paymentMethod || "CASH",
                description,
                date: new Date(date),
                memberId: memberId || null
            }
        });

        return NextResponse.json(transaction);
    } catch (error) {
        console.error("Error creating transaction:", error);
        return NextResponse.json({ error: 'Failed to create transaction' }, { status: 500 });
    }
}
