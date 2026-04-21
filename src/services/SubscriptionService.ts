
import { prisma } from "@/lib/prisma";

export class SubscriptionService {
    static async getSubscription(tenantId: string) {
        return await prisma.subscription.findUnique({
            where: { tenantId },
            include: { plan: true }
        });
    }

    static async getPlans() {
        return await prisma.plan.findMany({
            where: { isActive: true },
            orderBy: { price: "asc" }
        });
    }

    static async updateSubscription(tenantId: string, planId: string) {
        const plan = await prisma.plan.findUnique({ where: { id: planId } });
        const existingSub = await prisma.subscription.findUnique({ where: { tenantId } });

        const isPaidPlan = plan && Number(plan.price) > 0;

        // Rule: Mandatory 30-day trial for all NEW paid subscriptions
        const trialDays = 30;
        const now = new Date();
        const trialEndDate = new Date(now.getTime() + trialDays * 24 * 60 * 60 * 1000);

        const shouldGetTrial = isPaidPlan && (!existingSub || existingSub.planId === 'TRIAL');

        const periodEnd = new Date(now.getTime() + (plan?.durationDays ?? 30) * 24 * 60 * 60 * 1000);

        return await prisma.subscription.upsert({
            where: { tenantId },
            create: {
                tenantId,
                planId,
                status: shouldGetTrial ? "TRIALING" : "ACTIVE",
                billingCycle: plan?.billingCycle ?? "MONTHLY",
                trialStartedAt: now,
                trialEndsAt: shouldGetTrial ? trialEndDate : null,
                currentPeriodStart: now,
                currentPeriodEnd: periodEnd,
            },
            update: {
                planId,
                status: shouldGetTrial ? "TRIALING" : "ACTIVE",
                billingCycle: plan?.billingCycle ?? "MONTHLY",
                trialEndsAt: shouldGetTrial ? trialEndDate : (existingSub?.status === 'TRIALING' ? existingSub.trialEndsAt : null),
                currentPeriodStart: now,
                currentPeriodEnd: periodEnd,
            }
        });
    }

    static async getActivePlan(tenantId: string) {
        const sub = await prisma.subscription.findUnique({
            where: { tenantId },
            include: { plan: true },
        });

        if (!sub || !sub.plan) return null;

        return {
            ...sub.plan,
            status: sub.status,
            currentPeriodEnd: sub.currentPeriodEnd,
        };
    }
}
