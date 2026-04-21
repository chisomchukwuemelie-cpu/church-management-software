"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { creditOnPayment } from "@/lib/sms-credits";

type Plan = {
    id: string;
    name: string;
    slug: string;
    description: string | null;
    price: any;
    billingCycle: string;
    durationDays: number;
    memberLimit: number;
    smsUnits: number;
    features: string;
    isActive: boolean;
    isFeatured: boolean;
    createdAt: Date;
    updatedAt: Date;
};

// ─────────────────────────────────────────────
// GET: Current Subscription
// ─────────────────────────────────────────────
export async function getSubscription() {
    const session = await auth();
    const tenantId = (session?.user as any)?.tenantId;
    if (!tenantId) return null;

    try {
        return await prisma.subscription.findUnique({
            where: { tenantId },
            include: { plan: true, invoices: { orderBy: { createdAt: "desc" }, take: 12, include: { plan: true } } }
        });
    } catch {
        return null;
    }
}

// ─────────────────────────────────────────────
// GET: All Available Plans
// ─────────────────────────────────────────────
export async function getPlans(): Promise<Plan[]> {
    try {
        return await prisma.plan.findMany({
            where: { isActive: true },
            orderBy: { price: "asc" }
        });
    } catch {
        return [];
    }
}

// ─────────────────────────────────────────────
// GET: Invoice history
// ─────────────────────────────────────────────
export async function getInvoices() {
    const session = await auth();
    const tenantId = (session?.user as any)?.tenantId;
    if (!tenantId) return [];

    try {
        return await prisma.invoice.findMany({
            where: { tenantId },
            include: { plan: true },
            orderBy: { createdAt: "desc" },
            take: 20
        });
    } catch {
        return [];
    }
}

// ─────────────────────────────────────────────
// ACTION: Start Free Trial
// ─────────────────────────────────────────────
export async function startTrial() {
    const session = await auth();
    const tenantId = (session?.user as any)?.tenantId;
    if (!tenantId) return { error: "Unauthorized" };

    try {
        const trialPlan = await prisma.plan.findFirst({ where: { slug: "TRIAL" } });
        if (!trialPlan) return { error: "Trial plan not found" };

        const existing = await prisma.subscription.findUnique({ where: { tenantId } });
        if (existing) return { error: "Subscription already exists" };

        const now = new Date();
        const trialEnd = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

        await prisma.subscription.create({
            data: {
                tenantId,
                planId: trialPlan.id,
                status: "TRIALING",
                billingCycle: "TRIAL",
                trialStartedAt: now,
                trialEndsAt: trialEnd,
                currentPeriodStart: now,
                currentPeriodEnd: trialEnd,
            }
        });

        revalidatePath("/admin/billing");
        return { success: true };
    } catch (e: any) {
        return { error: e.message };
    }
}

// ─────────────────────────────────────────────
// ACTION: Initiate Upgrade (Paystack)
// ─────────────────────────────────────────────
export async function initiateUpgrade(planSlug: string) {
    const session = await auth();
    const tenantId = (session?.user as any)?.tenantId;
    const email = session?.user?.email;

    if (!tenantId || !email) return { error: "Unauthorized" };

    const plan = await prisma.plan.findFirst({ where: { slug: planSlug } });
    if (!plan) return { error: "Plan not found" };

    const PAYSTACK_SECRET = process.env.PAYSTACK_SECRET_KEY;
    if (!PAYSTACK_SECRET) return { error: "Payment gateway not configured" };

    const reference = `rhema-${tenantId}-${Date.now()}`;

    try {
        const res = await fetch("https://api.paystack.co/transaction/initialize", {
            method: "POST",
            headers: {
                Authorization: `Bearer ${PAYSTACK_SECRET}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                email,
                amount: Number(plan.price) * 100, // kobo
                reference,
                currency: "NGN",
                metadata: { tenantId, planSlug, planId: plan.id },
                callback_url: `${process.env.NEXTAUTH_URL}/admin/billing?ref=${reference}`,
            }),
        });

        const data = await res.json();
        if (!data.status) return { error: data.message || "Paystack error" };

        // Create a pending invoice
        const sub = await prisma.subscription.findUnique({ where: { tenantId } });
        if (sub) {
            try {
                await prisma.invoice.create({
                    data: {
                        tenantId,
                        planId: plan.id,
                        subscriptionId: sub.id,
                        amount: plan.price,
                        currency: "NGN",
                        description: `Upgrade to ${plan.name} plan`,
                        status: "PENDING",
                        dueDate: new Date(),
                        reference,
                    }
                });
            } catch { /* invoice creation is non-critical */ }
        }

        return { url: data.data.authorization_url, reference };
    } catch (e: any) {
        return { error: e.message };
    }
}

// ─────────────────────────────────────────────
// ACTION: Verify Payment & Activate
// ─────────────────────────────────────────────
export async function verifyAndActivate(reference: string) {
    const PAYSTACK_SECRET = process.env.PAYSTACK_SECRET_KEY;
    if (!PAYSTACK_SECRET) return { error: "Payment gateway not configured" };

    try {
        const res = await fetch(`https://api.paystack.co/transaction/verify/${reference}`, {
            headers: { Authorization: `Bearer ${PAYSTACK_SECRET}` },
        });
        const data = await res.json();

        if (!data.status || data.data.status !== "success") {
            return { error: "Payment not successful" };
        }

        const { tenantId, planId } = data.data.metadata;
        const plan = await prisma.plan.findUnique({ where: { id: planId } });
        if (!plan) return { error: "Plan not found" };

        const now = new Date();
        const periodEnd = new Date(now.getTime() + plan.durationDays * 24 * 60 * 60 * 1000);

        await prisma.subscription.upsert({
            where: { tenantId },
            create: {
                tenantId,
                planId,
                status: "ACTIVE",
                billingCycle: plan.billingCycle,
                currentPeriodStart: now,
                currentPeriodEnd: periodEnd,
            },
            update: {
                planId,
                status: "ACTIVE",
                billingCycle: plan.billingCycle,
                currentPeriodStart: now,
                currentPeriodEnd: periodEnd,
                cancelAtPeriodEnd: false,
                cancelledAt: null,
            }
        });

        // ✅ Credit SMS units via the Provider channel (Paystack → creditOnPayment)
        await creditOnPayment(tenantId, plan.slug);

        // Mark invoice as paid
        await prisma.invoice.updateMany({
            where: { reference },
            data: { status: "PAID", paidAt: now }
        });

        revalidatePath("/admin/billing");
        return { success: true };
    } catch (e: any) {
        return { error: e.message };
    }
}

// ─────────────────────────────────────────────
// ACTION: Cancel Subscription
// ─────────────────────────────────────────────
export async function cancelSubscription() {
    const session = await auth();
    const tenantId = (session?.user as any)?.tenantId;
    if (!tenantId) return { error: "Unauthorized" };

    try {
        await prisma.subscription.update({
            where: { tenantId },
            data: {
                cancelAtPeriodEnd: true,
                cancelledAt: new Date(),
            }
        });
        revalidatePath("/admin/billing");
        return { success: true };
    } catch (e: any) {
        return { error: e.message };
    }
}

// ─────────────────────────────────────────────
// GET: Active Plan (lightweight helper)
// ─────────────────────────────────────────────
export async function getActivePlan() {
    const session = await auth();
    const tenantId = (session?.user as any)?.tenantId;
    if (!tenantId) return null;

    try {
        const sub = await prisma.subscription.findUnique({
            where: { tenantId },
            include: { plan: true }
        });
        return sub?.plan ?? null;
    } catch {
        return null;
    }
}
