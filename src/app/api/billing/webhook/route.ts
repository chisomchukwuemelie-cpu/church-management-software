import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createHmac } from "crypto";
import { creditOnPayment } from "@/lib/sms-credits";

const PAYSTACK_SECRET = process.env.PAYSTACK_SECRET_KEY ?? "";

/**
 * Paystack Webhook Handler
 * Listens for charge.success events to activate subscriptions.
 * Verifies the x-paystack-signature header to prevent spoofing.
 */
export async function POST(req: Request) {
    const body = await req.text();
    const signature = req.headers.get("x-paystack-signature") ?? "";

    // Verify signature
    const hash = createHmac("sha512", PAYSTACK_SECRET)
        .update(body)
        .digest("hex");

    if (hash !== signature) {
        console.error("[Billing Webhook] Invalid Paystack signature");
        return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }

    let event: any;
    try {
        event = JSON.parse(body);
    } catch {
        return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
    }

    const { event: eventType, data } = event;

    if (eventType === "charge.success") {
        const { reference, metadata, status } = data;

        if (status !== "success") {
            return NextResponse.json({ received: true });
        }

        const { tenantId, planId } = metadata ?? {};

        if (!tenantId || !planId) {
            console.error("[Billing Webhook] Missing tenantId or planId in metadata", { reference });
            return NextResponse.json({ error: "Missing metadata" }, { status: 400 });
        }

        try {
            const plan = await prisma.plan.findUnique({ where: { id: planId } });
            if (!plan) {
                console.error("[Billing Webhook] Plan not found", planId);
                return NextResponse.json({ error: "Plan not found" }, { status: 400 });
            }

            const now = new Date();
            const periodEnd = new Date(now.getTime() + plan.durationDays * 24 * 60 * 60 * 1000);

            // Activate / upgrade subscription
            await prisma.subscription.upsert({
                where: { tenantId },
                create: {
                    tenantId,
                    planId,
                    status: "ACTIVE",
                    billingCycle: plan.billingCycle,
                    currentPeriodStart: now,
                    currentPeriodEnd: periodEnd,
                    trialStartedAt: now,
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

            // ✅ Provider Channel: Credit SMS units based on plan
            // Paystack fires this → units are automatically deposited
            await creditOnPayment(tenantId, plan.slug);

            // Mark the invoice as PAID
            await prisma.invoice.updateMany({
                where: { reference },
                data: { status: "PAID", paidAt: now }
            });

            console.info(`[Billing Webhook] Activated ${plan.name} for tenant ${tenantId}`);
        } catch (err) {
            console.error("[Billing Webhook] DB error:", err);
            return NextResponse.json({ error: "Database error" }, { status: 500 });
        }
    }

    if (eventType === "subscription.disable") {
        // Paystack subscription cancelled
        const { subscription_code, customer } = data ?? {};
        console.info(`[Billing Webhook] Subscription disabled: ${subscription_code}`);
        // Future: look up tenant by gatewaySubId and mark as CANCELLED
    }

    return NextResponse.json({ received: true });
}
