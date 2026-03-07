import { ReactNode } from "react";
import { getSubscription } from "@/app/actions/subscription";
import { ShieldAlert, Clock } from "lucide-react";
import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

interface SubscriptionGateProps {
    children: ReactNode;
}

const TRIAL_DAYS = 30;

export default async function SubscriptionGate({ children }: SubscriptionGateProps) {
    const session = await auth();

    // SUPER_ADMIN is always exempt — never blocked
    if (session?.user?.role === "SUPER_ADMIN") {
        return <>{children}</>;
    }

    const isAdmin = session?.user?.role === "ADMIN";
    const tenantId = session?.user?.tenantId;

    // No tenant = no gate (public routes, unauthenticated users)
    if (!tenantId) {
        return <>{children}</>;
    }

    // Check if there's an active subscription
    const res = await getSubscription();

    if (res?.success && res.data) {
        const { status, trialEndsAt, plan } = res.data;

        // Active subscription — allow access
        if (status === "ACTIVE") {
            return <>{children}</>;
        }

        // Explicit trial with valid end date
        if (status === "TRIALING" && trialEndsAt && new Date(trialEndsAt) > new Date()) {
            return <>{children}</>;
        }

        // Subscription exists but is expired/cancelled/inactive
        return <BlockedView message="Your subscription has expired. Please renew to continue using the platform." isAdmin={isAdmin} />;
    }

    // No subscription record — check 30-day free trial based on tenant creation date
    const tenant = await prisma.tenant.findUnique({
        where: { id: tenantId },
        select: { createdAt: true }
    });

    if (tenant) {
        const trialEnd = new Date(tenant.createdAt);
        trialEnd.setDate(trialEnd.getDate() + TRIAL_DAYS);
        const now = new Date();
        const daysRemaining = Math.ceil((trialEnd.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

        if (now < trialEnd) {
            // Still within 30-day trial
            return <>{children}</>;
        }

        // Trial expired — block access
        return <BlockedView
            message="Your 30-day free trial has ended. Subscribe to a plan to continue using Rhema Suite."
            isAdmin={isAdmin}
        />;
    }

    // Fallback — shouldn't happen, but allow access
    return <>{children}</>;
}

function BlockedView({ message, isAdmin }: { message: string; isAdmin?: boolean }) {
    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-900 p-6">
            <div className="max-w-md w-full text-center space-y-6 bg-white p-8 rounded-2xl shadow-xl border border-rose-100">
                <div className="w-20 h-20 bg-rose-50 rounded-full flex items-center justify-center mx-auto text-rose-500">
                    <ShieldAlert className="w-10 h-10" />
                </div>
                <div className="space-y-2">
                    <h1 className="text-2xl font-black text-slate-900">Access Blocked</h1>
                    <p className="text-slate-500 font-medium">{message}</p>
                </div>
                <div className="pt-6">
                    {isAdmin ? (
                        <Link
                            href="/admin/settings/billing"
                            className="inline-flex w-full items-center justify-center py-4 px-6 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold transition-all shadow-lg hover:shadow-indigo-500/25"
                        >
                            Choose a Plan
                        </Link>
                    ) : (
                        <div className="px-6 py-4 bg-slate-100 rounded-xl">
                            <p className="text-sm font-medium text-slate-600">Please contact your church administrator to subscribe.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
