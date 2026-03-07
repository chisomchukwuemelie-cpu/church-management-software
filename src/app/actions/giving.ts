"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";

export async function getAvailableFunds() {
    const session = await auth();
    if (!session?.user?.tenantId) return [];

    return await prisma.fund.findMany({
        where: { tenantId: session.user.tenantId, isActive: true },
        orderBy: { name: "asc" }
    });
}

export async function setupRecurringGiving(data: {
    amount: number;
    interval: "WEEKLY" | "MONTHLY";
    day: number;
    fundId?: string;
}) {
    const session = await auth();
    if (!session?.user?.email || !session?.user?.tenantId) throw new Error("Unauthorized");

    const member = await prisma.member.findFirst({
        where: { email: session.user.email, tenantId: session.user.tenantId }
    });

    if (!member) throw new Error("Member not found");

    await prisma.member.update({
        where: { id: member.id },
        data: {
            isRecurring: true,
            recurringInterval: data.interval,
            recurringDay: data.day
        }
    });

    // Create initial transaction or log the intent
    await prisma.transaction.create({
        data: {
            amount: data.amount,
            type: "TITHE", // Default or based on fund
            category: "INCOME",
            status: "PENDING",
            memberId: member.id,
            fundId: data.fundId,
            tenantId: session.user.tenantId,
            description: `Recurring ${data.interval} giving setup`
        }
    });

    revalidatePath("/app/give");
    return { success: true };
}

export async function submitOneTimeGift(data: {
    amount: number;
    fundId: string;
    paymentMethod: string;
}) {
    const session = await auth();
    if (!session?.user?.email || !session?.user?.tenantId) throw new Error("Unauthorized");

    const member = await prisma.member.findFirst({
        where: { email: session.user.email, tenantId: session.user.tenantId }
    });

    const fund = await prisma.fund.findFirst({
        where: { id: data.fundId, tenantId: session.user.tenantId }
    });

    if (!fund) throw new Error("Fund not found");

    const transaction = await prisma.transaction.create({
        data: {
            amount: data.amount,
            type: fund.name.toUpperCase().includes("TITHE") ? "TITHE" : "PROJECT",
            category: "INCOME",
            status: "COMPLETED",
            paymentMethod: data.paymentMethod,
            memberId: member?.id,
            fundId: data.fundId,
            tenantId: session.user.tenantId,
            date: new Date()
        }
    });

    // Update fund current amount
    await prisma.fund.update({
        where: { id: data.fundId },
        data: {
            currentAmount: { increment: data.amount }
        }
    });

    revalidatePath("/app/give");
    revalidatePath("/admin");
    return { success: true, transactionId: transaction.id };
}

export async function createFund(data: {
    name: string;
    description: string;
    targetAmount: number;
}) {
    const session = await auth();
    if (!session?.user?.tenantId) throw new Error("Unauthorized");

    const fund = await prisma.fund.create({
        data: {
            name: data.name,
            description: data.description,
            targetAmount: data.targetAmount,
            tenantId: session.user.tenantId
        }
    });

    revalidatePath("/admin");
    return fund;
}

export async function getGivingStatementData(year: number) {
    const session = await auth();
    if (!session?.user?.email || !session?.user?.tenantId) throw new Error("Unauthorized");

    const member = await prisma.member.findFirst({
        where: { email: session.user.email, tenantId: session.user.tenantId },
        include: { tenant: true }
    });

    if (!member) throw new Error("Member not found");

    const startDate = new Date(year, 0, 1);
    const endDate = new Date(year, 11, 31, 23, 59, 59);

    const transactions = await prisma.transaction.findMany({
        where: {
            memberId: member.id,
            status: "COMPLETED",
            date: { gte: startDate, lte: endDate }
        },
        include: { fund: true },
        orderBy: { date: "asc" }
    });

    return {
        member: {
            name: `${member.firstName} ${member.lastName}`,
            email: member.email,
            address: member.address
        },
        church: {
            name: member.tenant?.name || "Rhema Suite",
            address: member.tenant?.address || ""
        },
        year,
        transactions,
        total: transactions.reduce((sum, tx) => sum + tx.amount, 0)
    };
}
