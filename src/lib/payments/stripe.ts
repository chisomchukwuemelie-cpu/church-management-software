
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string, {
    apiVersion: "2026-01-28.clover" as any, // Using the version expected by the library
});

export async function createStripeCheckout(email: string, amount: number, metadata: any) {
    const session = await stripe.checkout.sessions.create({
        payment_method_types: ["card"],
        line_items: [
            {
                price_data: {
                    currency: "usd",
                    product_data: {
                        name: metadata.planName || "Church CMS Subscription",
                        description: `Subscription for ${metadata.tenantName}`,
                    },
                    unit_amount: amount * 100, // Stripe uses cents
                },
                quantity: 1,
            },
        ],
        mode: "payment", // or 'subscription' if using Stripe Billing
        success_url: `${process.env.NEXT_PUBLIC_APP_URL}/admin/settings/billing/callback?session_id={CHECKOUT_SESSION_ID}&gateway=stripe`,
        cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/admin/settings/billing`,
        customer_email: email,
        metadata: {
            tenantId: metadata.tenantId,
            planId: metadata.planId,
        },
    });

    return { url: session.url, reference: session.id };
}

export async function verifyStripeSession(sessionId: string) {
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    return {
        status: session.payment_status === "paid",
        metadata: session.metadata,
        amount: session.amount_total ? session.amount_total / 100 : 0,
    };
}
