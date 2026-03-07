import { prisma } from "./prisma";

export type FeatureLimit = "MEMBER_COUNT" | "SMS_COUNT" | "MEDIA_STORAGE";

const LIMITS: Record<string, Record<FeatureLimit, number>> = {
    "FREE": {
        "MEMBER_COUNT": 100,
        "SMS_COUNT": 50,
        "MEDIA_STORAGE": 1024 * 1024 * 500, // 500MB
    },
    "PRO": {
        "MEMBER_COUNT": 1000,
        "SMS_COUNT": 5000,
        "MEDIA_STORAGE": 1024 * 1024 * 5000, // 5GB
    },
    "PREMIUM": {
        "MEMBER_COUNT": 1000000, // Effectively unlimited
        "SMS_COUNT": 1000000,
        "MEDIA_STORAGE": 1024 * 1024 * 100000, // 100GB
    }
};

export async function checkFeatureLimit(tenantId: string, feature: FeatureLimit): Promise<{ allowed: boolean; current: number; limit: number }> {
    const subscription = await prisma.subscription.findUnique({
        where: { tenantId },
        include: { plan: true }
    });

    const planName = subscription?.plan.name || "FREE";
    const limits = LIMITS[planName] || LIMITS["FREE"];
    const limit = limits[feature];

    let current = 0;

    switch (feature) {
        case "MEMBER_COUNT":
            current = await prisma.member.count({ where: { tenantId } });
            break;
        case "SMS_COUNT":
            // Assuming we have a way to track monthly SMS
            current = 0;
            break;
        case "MEDIA_STORAGE":
            // The Media model currently lacks a size field as it primarily stores URLs.
            current = 0;
            break;
    }

    return {
        allowed: current < limit,
        current,
        limit
    };
}
