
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
            orderBy: { price: "asc" }
        });
    }

    static async updateSubscription(tenantId: string, planId: string) {
        const plan = await prisma.plan.findUnique({ where: { id: planId } });
        const existingSub = await prisma.subscription.findUnique({ where: { tenantId } });

        const isPaidPlan = plan && plan.price > 0;

        // Rule: Mandatory 30-day trial for all NEW paid subscriptions
        // If they don't have a subscription or are on FREE, and they pick a paid plan, they get a trial.
        const trialDays = 30;
        const now = new Date();
        const trialEndDate = new Date(now.getTime() + trialDays * 24 * 60 * 60 * 1000);

        const shouldGetTrial = isPaidPlan && (!existingSub || existingSub.planId === 'FREE');

        return await prisma.subscription.upsert({
            where: { tenantId },
            create: {
                tenantId,
                planId,
                status: shouldGetTrial ? "TRIALING" : "ACTIVE",
                startDate: now,
                trialEndsAt: shouldGetTrial ? trialEndDate : null,
                endDate: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000)
            },
            update: {
                planId,
                status: shouldGetTrial ? "TRIALING" : (isPaidPlan ? "ACTIVE" : "ACTIVE"),
                trialEndsAt: shouldGetTrial ? trialEndDate : (existingSub?.status === 'TRIALING' ? existingSub.trialEndsAt : null),
                endDate: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000)
            }
        });
    }
}
