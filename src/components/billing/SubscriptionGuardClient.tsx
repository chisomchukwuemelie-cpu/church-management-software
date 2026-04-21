"use client";

import { usePathname, useRouter } from "next/navigation";
import { Lock } from "lucide-react";

export function SubscriptionGuardClient({
    isExpired,
    children,
}: {
    isExpired: boolean;
    children: React.ReactNode;
}) {
    const pathname = usePathname();
    const router = useRouter();

    // Whitelist paths where expired users can still go 
    // (so they can upgrade or logout)
    const isWhitelisted =
        pathname === "/admin/billing" ||
        pathname === "/pricing" ||
        pathname.startsWith("/api/auth");

    if (isExpired && !isWhitelisted) {
        return (
            <div className="min-h-screen inset-0 fixed z-50 bg-background flex flex-col items-center justify-center p-4">
                <div className="max-w-md w-full text-center space-y-6 bg-card p-8 rounded-2xl border shadow-xl">
                    <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Lock className="w-8 h-8" />
                    </div>
                    <h2 className="text-3xl font-bold tracking-tight text-foreground">
                        Subscription Expired
                    </h2>
                    <p className="text-muted-foreground text-lg">
                        Your trial or subscription period has ended. Please upgrade your plan to continue accessing Rhema Suite.
                    </p>
                    <div className="pt-4 flex flex-col gap-3">
                        <button
                            onClick={() => router.push("/admin/billing")}
                            className="w-full py-3 px-4 bg-primary text-primary-foreground font-semibold rounded-lg hover:bg-primary/90 transition-colors"
                        >
                            View Billing & Upgrade
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return <>{children}</>;
}
