import { prisma } from "./prisma";
import { SubscriptionService } from "@/services/SubscriptionService";

export type FeatureLimit = "MEMBER_COUNT" | "SMS_COUNT";

export async function checkFeatureLimit(tenantId: string, feature: FeatureLimit, additionalUnits: number = 0): Promise<{ allowed: boolean; current: number; limit: number }> {
    const plan = await SubscriptionService.getActivePlan(tenantId);
    
    // Default fallback limits if no plan found (shouldn't happen on a locked route but just in case)
    const fallbackLimit = 50; 
    let limit = fallbackLimit;
    
    if (plan) {
        if (feature === "MEMBER_COUNT" && plan.memberLimit !== undefined) {
            limit = plan.memberLimit;
        } else if (feature === "SMS_COUNT" && plan.smsUnits !== undefined) {
            limit = plan.smsUnits;
        }
    }

    let current = 0;

    if (feature === "MEMBER_COUNT") {
        current = await prisma.member.count({ where: { tenantId } });
        // Include the actual proposed addition (usually 1 for individual, or N for bulk)
        return {
            allowed: (current + additionalUnits) <= limit,
            current,
            limit
        };
    }

    if (feature === "SMS_COUNT") {
        // SMS count should reset per billing cycle.
        // For simplicity, we assume we check against messages sent in the current period.
        const subscription = await prisma.subscription.findUnique({ where: { tenantId } });
        const start = subscription?.currentPeriodStart || new Date(new Date().getFullYear(), new Date().getMonth(), 1);
        
        current = await prisma.communicationRecord.count({
            where: {
                tenantId,
                type: "SMS",
                status: "SENT",
                createdAt: {
                    gte: start
                }
            }
        });
        
        return {
            allowed: (current + additionalUnits) <= limit,
            current,
            limit
        };
    }

    return { allowed: false, current: 0, limit: 0 };
}
