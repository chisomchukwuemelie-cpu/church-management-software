import { SubscriptionGuard } from "@/components/billing/SubscriptionGuard";
import AppLayoutClient from "./AppLayoutClient";

export default function AppLayout({ children }: { children: React.ReactNode }) {
    return (
        <SubscriptionGuard>
            <AppLayoutClient>{children}</AppLayoutClient>
        </SubscriptionGuard>
    );
}
