"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { initiatePayment, PaymentGateway } from "@/lib/payments/factory";
import { wrapAction } from "@/lib/action-utils";
import { revalidatePath } from "next/cache";
import { verifyStripeSession } from "@/lib/payments/stripe";
import { verifyFlutterwaveTransaction } from "@/lib/payments/flutterwave";

const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY;

export async function initiateDonation(data: {
    amount: number;
    type: string; // TITHE, OFFERING, SEED_FAITH, PROJECT
    gateway: PaymentGateway;
}) {
    return wrapAction(async () => {
        const session = await auth();
        if (!session?.user?.id || !session.user.tenantId) {
            throw new Error("Unauthorized access. Please log in to give.");
        }

        const tenantId = session.user.tenantId;
        const email = session.user.email;
        if (!email) throw new Error("User email not found");

        const tenant = await prisma.tenant.findUnique({ where: { id: tenantId } });

        const metadata = {
            tenantId,
            tenantName: tenant?.name,
            memberId: session.user.id,
            paymentType: "DONATION",
            donationType: data.type,
            callbackPath: "/app/give/callback", // Member Hub callback
        };

        return await initiatePayment(data.gateway, email, data.amount, metadata);
    });
}

export async function verifyDonation(reference: string, gateway: PaymentGateway) {
    return wrapAction(async () => {
        const session = await auth();
        if (!session?.user?.id) throw new Error("Unauthorized access");

        let verificationResult: { status: boolean; metadata: any; amount: number };

        if (gateway === "STRIPE") {
            const stripeRes = await verifyStripeSession(reference);
            verificationResult = { status: stripeRes.status, metadata: stripeRes.metadata, amount: stripeRes.amount };
        } else if (gateway === "FLUTTERWAVE") {
            const flwRes = await verifyFlutterwaveTransaction(reference);
            verificationResult = { status: flwRes.status, metadata: flwRes.metadata, amount: flwRes.amount };
        } else {
            // Paystack
            const response = await fetch(`https://api.paystack.co/transaction/verify/${reference}`, {
                headers: { Authorization: `Bearer ${PAYSTACK_SECRET_KEY}` }
            });
            const data = await response.json();
            verificationResult = {
                status: data.status && data.data.status === "success",
                metadata: data.data.metadata,
                amount: data.data.amount / 100 // Paystack is in kobo
            };
        }

        if (!verificationResult.status || !verificationResult.metadata) {
            throw new Error("Payment verification failed or missing metadata");
        }

        const { tenantId, memberId, donationType } = verificationResult.metadata;

        // Verify it belongs to the current user
        if (memberId !== session.user.id) {
            throw new Error("Transaction identity mismatch");
        }

        // Create the transaction record
        await prisma.transaction.create({
            data: {
                amount: verificationResult.amount,
                type: donationType || "OFFERING",
                category: "INCOME",
                status: "COMPLETED",
                description: `Online Donation (${gateway})`,
                paymentMethod: gateway,
                memberId: memberId,
                tenantId: tenantId,
                date: new Date()
            }
        });

        revalidatePath("/app/give");
        return { success: true };
    });
}
