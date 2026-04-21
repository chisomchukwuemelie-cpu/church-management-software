import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendBillingReminderEmail } from "@/lib/email";

// This endpoint matches the cron job setup in vercel.json.
export async function GET(req: Request) {
    // Basic protection (Vercel sets cron secret automatically, but we check if it matches)
    const authHeader = req.headers.get("authorization");
    if (process.env.CRON_SECRET && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
        return new NextResponse("Unauthorized", { status: 401 });
    }

    try {
        const now = new Date();
        const next7Days = new Date();
        next7Days.setDate(next7Days.getDate() + 7);

        // Find subscriptions expiring in exactly 7 days
        // Assuming cron runs daily, we look for periods ending strictly between day 7 and day 8
        const endOf7Days = new Date(next7Days);
        endOf7Days.setDate(endOf7Days.getDate() + 1);

        const expiringSubs = await prisma.subscription.findMany({
            where: {
                currentPeriodEnd: {
                    gte: next7Days,
                    lt: endOf7Days
                },
                status: {
                    notIn: ["EXPIRED", "CANCELED"]
                }
            },
            include: {
                tenant: {
                    select: {
                        id: true,
                        name: true,
                        settings: true,
                    }
                },
                plan: true,
            }
        });

        const updates = [];

        // In a real email provider, we'd send an email here.
        // For Rhema Suite, we'll log an audit trait or send SMS to the tenant leader if configured.
        for (const sub of expiringSubs) {
            const leaderEmail = (sub.tenant.settings as any)?.email;
            const message = `Notice: Your Rhema Suite ${sub.plan.name} will expire/renew in 7 days on ${sub.currentPeriodEnd?.toDateString()}.`;

            // Send email reminder if tenant email is configured
            if (leaderEmail) {
                await sendBillingReminderEmail(
                    leaderEmail,
                    sub.tenant.name,
                    sub.plan.name,
                    sub.currentPeriodEnd?.toDateString() || "soon"
                );
            }
            
            // Log the event for Super Admin visibility
            updates.push(
                prisma.auditLog.create({
                    data: {
                        action: "BILLING_SYSTEM",
                        entity: "Subscription",
                        entityId: sub.id,
                        details: JSON.stringify({ msg: "Upcoming 7-day expiration reminder sent.", plan: sub.plan.name, emailSent: !!leaderEmail }),
                        tenantId: sub.tenant.id,
                        actorId: "SYSTEM",
                    }
                })
            );

            // Also check for auto-expire transition
            // If the sub is already past its currentPeriodEnd entirely (checked globally)
        }

        // Also update sub statuses to EXPIRED if they crossed current date but statuses haven't updated
        const newlyExpired = await prisma.subscription.updateMany({
            where: {
                currentPeriodEnd: {
                    lt: now
                },
                status: {
                    notIn: ["EXPIRED", "CANCELED", "TRIALING"] 
                }
            },
            data: {
                status: "EXPIRED"
            }
        });

        // Also update expired trials
        const newlyExpiredTrials = await prisma.subscription.updateMany({
            where: {
                trialEndsAt: {
                    lt: now
                },
                status: "TRIALING"
            },
            data: {
                status: "EXPIRED"
            }
        });

        await prisma.$transaction(updates);

        return NextResponse.json({ 
            success: true, 
            remindersSent: expiringSubs.length,
            subsExpired: newlyExpired.count + newlyExpiredTrials.count,
        });
    } catch (error: any) {
        console.error("Cron Error [Billing]:", error);
        return new NextResponse(error?.message || "Internal Server Error", { status: 500 });
    }
}
