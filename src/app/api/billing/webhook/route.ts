import { NextResponse } from "next/server";
import Stripe from "stripe";
import { prisma } from "@/lib/prisma";
import { headers } from "next/headers";

let _stripe: Stripe | null = null;

function getStripe(): Stripe {
    if (!_stripe) {
        _stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "", {
            apiVersion: "2026-01-28.clover" as any,
        });
    }
    return _stripe;
}

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

export async function POST(req: Request) {
    const body = await req.text();
    const signature = (await headers()).get("stripe-signature") as string;
    const stripe = getStripe();

    let event: Stripe.Event;

    try {
        if (!webhookSecret) {
            console.warn("Stripe Webhook Secret not set. Skipping signature verification (Not recommended for prod).");
            event = JSON.parse(body);
        } else {
            event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
        }
    } catch (err: any) {
        console.error(`Webhook signature verification failed: ${err.message}`);
        return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
    }

    const session = event.data.object as Stripe.Checkout.Session;

    if (event.type === "checkout.session.completed") {
        const metadata = session.metadata;
        if (!metadata || !metadata.tenantId || !metadata.planId) {
            console.error("Missing metadata in Stripe session", session.id);
            return NextResponse.json({ error: "Missing metadata" }, { status: 400 });
        }

        const { tenantId, planId } = metadata;

        try {
            await prisma.subscription.upsert({
                where: { tenantId },
                create: {
                    tenantId,
                    planId,
                    status: "ACTIVE",
                    startDate: new Date(),
                    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
                },
                update: {
                    planId,
                    status: "ACTIVE",
                    startDate: new Date(),
                    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
                }
            });
        } catch (error) {
            console.error("Failed to update subscription via webhook:", error);
            return NextResponse.json({ error: "Database update failed" }, { status: 500 });
        }
    }

    return NextResponse.json({ received: true });
}
