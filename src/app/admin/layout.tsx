import { SubscriptionGuard } from "@/components/billing/SubscriptionGuard";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    return (
        <SubscriptionGuard>
            {children}
        </SubscriptionGuard>
    );
}
