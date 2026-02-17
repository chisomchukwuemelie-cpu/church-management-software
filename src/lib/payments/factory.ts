
import { createCheckoutSession as createPaystackSession } from "@/app/actions/subscription"; // We should refactor this
import { createStripeCheckout } from "./stripe";
import { initializeFlutterwavePayment } from "./flutterwave";

export type PaymentGateway = "PAYSTACK" | "STRIPE" | "FLUTTERWAVE";

export async function initiatePayment(gateway: PaymentGateway, email: string, amount: number, metadata: any) {
    switch (gateway) {
        case "STRIPE":
            return await createStripeCheckout(email, amount, metadata);
        case "FLUTTERWAVE":
            return await initializeFlutterwavePayment(email, amount, metadata);
        case "PAYSTACK":
        default:
            // For now, keeping the existing logic or moving it here
            return await initializePaystackPayment(email, amount, metadata);
    }
}

async function initializePaystackPayment(email: string, amount: number, metadata: any) {
    const response = await fetch("https://api.paystack.co/transaction/initialize", {
        method: "POST",
        headers: {
            Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            email,
            amount: amount * 100, // Paystack uses kobo
            metadata,
            callback_url: `${process.env.NEXT_PUBLIC_APP_URL}/admin/settings/billing/callback?gateway=paystack`,
        }),
    });

    const data = await response.json();
    if (!data.status) throw new Error(data.message || "Paystack failed");
    return { url: data.data.authorization_url, reference: data.data.reference };
}
