
import Stripe from "stripe";

let _stripe: Stripe | null = null;

function getStripe(): Stripe {
    if (!_stripe) {
        _stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string, {
            apiVersion: "2026-01-28.clover" as any,
        });
    }
    return _stripe;
}

export async function createStripeCheckout(email: string, amount: number, metadata: any) {
    const stripe = getStripe();
    const session = await stripe.checkout.sessions.create({
        payment_method_types: ["card"],
        line_items: [
            {
                price_data: {
                    currency: "usd",
                    product_data: {
                        name: metadata.planName || "Rhema Suite Subscription",
                        description: `Subscription for ${metadata.tenantName}`,
                    },
                    unit_amount: amount * 100,
                },
                quantity: 1,
            },
        ],
        mode: "payment",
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
    const stripe = getStripe();
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    return {
        status: session.payment_status === "paid",
        metadata: session.metadata,
        amount: session.amount_total ? session.amount_total / 100 : 0,
    };
}
