"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";
import { initiatePayment, PaymentGateway } from "@/lib/payments/factory";
import { verifyStripeSession } from "@/lib/payments/stripe";
import { verifyFlutterwaveTransaction } from "@/lib/payments/flutterwave";

const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY;

import { SubscriptionService } from "@/services/SubscriptionService";
import { wrapAction } from "@/lib/action-utils";

export async function getSubscription() {
    return wrapAction(async () => {
        const session = await auth();
        if (!session?.user?.tenantId) throw new Error("Unauthorized access");
        return await SubscriptionService.getSubscription(session.user.tenantId);
    });
}

export async function getPlans() {
    return wrapAction(async () => {
        return await SubscriptionService.getPlans();
    });
}

export async function createCheckoutSession(planId: string, gateway: PaymentGateway = "PAYSTACK") {
    return wrapAction(async () => {
        const session = await auth();
        const tenantId = session?.user?.tenantId;
        const email = session?.user?.email;

        if (!email || !tenantId) throw new Error("Unauthorized access");

        const plan = await prisma.plan.findUnique({ where: { id: planId } });
        if (!plan) throw new Error("Plan not found");

        const tenant = await prisma.tenant.findUnique({ where: { id: tenantId } });

        const metadata = {
            tenantId,
            tenantName: tenant?.name,
            planId: plan.id,
            planName: plan.name,
        };

        return await initiatePayment(gateway, email, Number(plan.price), metadata);
    });
}

export async function verifyPayment(reference: string, gateway: PaymentGateway = "PAYSTACK") {
    return wrapAction(async () => {
        const session = await auth();
        const currentTenantId = session?.user?.tenantId;
        if (!currentTenantId) throw new Error("Unauthorized access");

        let verificationResult: { status: boolean; metadata: any };

        if (gateway === "STRIPE") {
            const stripeRes = await verifyStripeSession(reference);
            verificationResult = { status: stripeRes.status, metadata: stripeRes.metadata };
        } else if (gateway === "FLUTTERWAVE") {
            const flwRes = await verifyFlutterwaveTransaction(reference);
            verificationResult = { status: flwRes.status, metadata: flwRes.metadata };
        } else {
            const response = await fetch(`https://api.paystack.co/transaction/verify/${reference}`, {
                headers: { Authorization: `Bearer ${PAYSTACK_SECRET_KEY}` }
            });
            const data = await response.json();
            verificationResult = {
                status: data.status && data.data.status === "success",
                metadata: data.data.metadata
            };
        }

        if (!verificationResult.status || !verificationResult.metadata) {
            throw new Error("Payment verification failed or missing metadata");
        }

        const { tenantId, planId } = verificationResult.metadata;

        if (tenantId !== currentTenantId) {
            throw new Error("Tenant mismatch during verification");
        }

        await SubscriptionService.updateSubscription(tenantId, planId);

        revalidatePath("/admin/settings/subscription");
        return { success: true };
    });
}
export async function createPortalSession() {
    const session = await auth();
    if (!session?.user?.id || !session.user.tenantId) return { error: "Unauthorized" };

    // In a real app, you'd store the Stripe Customer ID in the Tenant model
    // For now, return a placeholder error as Stripe Customer Portal requires a registered ID.
    return { error: "Stripe Customer Portal integration requires a registered Stripe Customer ID." };
}

export async function getActivePlan() {
    const session = await auth();
    if (!session?.user?.tenantId) return null;

    const sub = await prisma.subscription.findUnique({
        where: { tenantId: session.user.tenantId },
        include: { plan: true }
    });

    return sub?.plan || { name: "FREE", price: 0 }; // Default to FREE
}
