import SubscriptionGate from "@/components/admin/SubscriptionGate";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    return (
        <SubscriptionGate>
            {children}
        </SubscriptionGate>
    );
}
