"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";
import { initiatePayment, PaymentGateway } from "@/lib/payments/factory";
import { verifyStripeSession } from "@/lib/payments/stripe";
import { verifyFlutterwaveTransaction } from "@/lib/payments/flutterwave";

const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY;

export async function getSubscription() {
    const session = await auth();
    if (!session?.user?.tenantId) return null;

    return await prisma.subscription.findUnique({
        where: { tenantId: session.user.tenantId },
        include: { plan: true }
    });
}

export async function getPlans() {
    return await prisma.plan.findMany({
        orderBy: { price: "asc" }
    });
}

export async function createCheckoutSession(planId: string, gateway: PaymentGateway = "PAYSTACK") {
    const session = await auth();
    if (!session?.user?.email || !session.user.tenantId) {
        return { error: "Unauthorized" };
    }

    const plan = await prisma.plan.findUnique({ where: { id: planId } });
    if (!plan) return { error: "Plan not found" };

    const tenant = await prisma.tenant.findUnique({ where: { id: session.user.tenantId } });

    try {
        const metadata = {
            tenantId: session.user.tenantId,
            tenantName: tenant?.name,
            planId: plan.id,
            planName: plan.name,
        };

        return await initiatePayment(gateway, session.user.email, plan.price, metadata);
    } catch (error: any) {
        console.error(`${gateway} Init Error:`, error);
        return { error: error.message };
    }
}

export async function verifyPayment(reference: string, gateway: PaymentGateway = "PAYSTACK") {
    const session = await auth();
    if (!session?.user?.tenantId) return { error: "Unauthorized" };

    try {
        let verificationResult: { status: boolean; metadata: any };

        if (gateway === "STRIPE") {
            const stripeRes = await verifyStripeSession(reference);
            verificationResult = { status: stripeRes.status, metadata: stripeRes.metadata };
        } else if (gateway === "FLUTTERWAVE") {
            const flwRes = await verifyFlutterwaveTransaction(reference);
            verificationResult = { status: flwRes.status, metadata: flwRes.metadata };
        } else {
            // Paystack
            const response = await fetch(`https://api.paystack.co/transaction/verify/${reference}`, {
                headers: {
                    Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`
                }
            });
            const data = await response.json();
            verificationResult = {
                status: data.status && data.data.status === "success",
                metadata: data.data.metadata
            };
        }

        if (!verificationResult.status || !verificationResult.metadata) {
            return { error: "Payment verification failed or missing metadata" };
        }

        const { tenantId, planId } = verificationResult.metadata;

        if (tenantId !== session.user.tenantId) {
            return { error: "Tenant mismatch" };
        }

        // Create or Update Subscription
        await prisma.subscription.upsert({
            where: { tenantId },
            create: {
                tenantId,
                planId,
                status: "ACTIVE",
                startDate: new Date(),
                endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days
            },
            update: {
                planId,
                status: "ACTIVE",
                startDate: new Date(),
                endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
            }
        });

        revalidatePath("/admin/settings/billing");
        return { success: true };
    } catch (error: any) {
        console.error("Verify Payment Error:", error);
        return { error: "Verification failed" };
    }
}
