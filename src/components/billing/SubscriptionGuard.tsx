import { auth } from "@/auth";
import { SubscriptionService } from "@/services/SubscriptionService";
import { SubscriptionGuardClient } from "./SubscriptionGuardClient";

export async function SubscriptionGuard({ children }: { children: React.ReactNode }) {
    const session = await auth();
    const tenantId = (session?.user as any)?.tenantId;

    if (!tenantId) {
        return <>{children}</>;
    }

    const plan = await SubscriptionService.getActivePlan(tenantId);
    let isExpired = false;

    if (plan) {
        if (plan.status === "EXPIRED" || plan.status === "CANCELED") {
            isExpired = true;
        }

        if (plan.currentPeriodEnd) {
            const now = new Date();
            // Buffer of 1 day to be safely lenient at exact cutoff
            const bufferDate = new Date(plan.currentPeriodEnd);
            bufferDate.setDate(bufferDate.getDate() + 1);

            if (now > bufferDate) {
                isExpired = true;
            }
        }
    } else {
        // Highly unlikely unless the DB is inconsistent or tenant just signed up and onboarding failed somewhere
        isExpired = true;
        // but wait! If there's no subscription record, they should theoretically be blocked until one is made. But we let admins fix this safely.
    }

    return (
        <SubscriptionGuardClient isExpired={isExpired}>
            {children}
        </SubscriptionGuardClient>
    );
}
