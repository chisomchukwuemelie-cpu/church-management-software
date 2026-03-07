import SubscriptionGate from "@/components/admin/SubscriptionGate";
import AppLayoutClient from "./AppLayoutClient";

export default function AppLayout({ children }: { children: React.ReactNode }) {
    return (
        <SubscriptionGate>
            <AppLayoutClient>{children}</AppLayoutClient>
        </SubscriptionGate>
    );
}
