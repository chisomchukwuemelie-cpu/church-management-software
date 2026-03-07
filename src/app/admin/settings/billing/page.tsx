"use client";

import { useEffect, useState } from "react";
import { getPlans, getSubscription, createCheckoutSession } from "@/app/actions/subscription";
import { PlanCard } from "@/components/admin/PlanCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { CreditCard, Calendar, ShieldCheck } from "lucide-react";

export default function BillingPage() {
    const [plans, setPlans] = useState<any[]>([]);
    const [subscription, setSubscription] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState<string | null>(null);

    useEffect(() => {
        async function loadData() {
            try {
                const [plansRes, subRes] = await Promise.all([
                    getPlans(),
                    getSubscription()
                ]);
                if (plansRes.success && plansRes.data) {
                    setPlans(plansRes.data);
                }
                if (subRes.success && subRes.data) {
                    setSubscription(subRes.data);
                }
            } catch (error) {
                toast.error("Failed to load billing data");
            } finally {
                setLoading(false);
            }
        }
        loadData();
    }, []);

    const handleSelectPlan = async (planId: string, planName: string) => {
        setActionLoading(planId);
        try {
            const res = await createCheckoutSession(planId, "STRIPE");
            if (!res.success) throw new Error(res.error || "Checkout failed");
            if (res.data?.url) {
                window.location.href = res.data.url;
            }
        } catch (error: any) {
            toast.error(error.message || "Failed to initiate payment");
        } finally {
            setActionLoading(null);
        }
    };

    if (loading) {
        return (
            <div className="p-8 space-y-8 animate-in fade-in duration-500">
                <div className="space-y-2">
                    <Skeleton className="h-10 w-64" />
                    <Skeleton className="h-5 w-96" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <Skeleton className="h-[500px] rounded-2xl" />
                    <Skeleton className="h-[500px] rounded-2xl" />
                    <Skeleton className="h-[500px] rounded-2xl" />
                </div>
            </div>
        );
    }

    return (
        <div className="p-8 max-w-7xl mx-auto space-y-10 animate-in slide-in-from-bottom-4 duration-700">
            {/* Header */}
            <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b pb-8">
                <div className="space-y-1">
                    <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Billing & Subscriptions</h1>
                    <p className="text-slate-500">Manage your church's subscription plan and billing history.</p>
                </div>
                {subscription && (
                    <Badge variant="outline" className="px-4 py-1.5 rounded-full border-emerald-100 bg-emerald-50 text-emerald-700 flex items-center gap-2">
                        <ShieldCheck className="h-4 w-4" />
                        Active Subscrpition: {subscription.plan.name}
                    </Badge>
                )}
            </header>

            {/* Current Status Widget */}
            {subscription && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Card className="border-none bg-indigo-50/50 shadow-sm border-2 border-indigo-100/50">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium text-indigo-600 flex items-center gap-2">
                                <CreditCard className="h-4 w-4" />
                                Payment Method
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-lg font-bold">Default Stripe Account</p>
                            <p className="text-sm text-slate-500">Auto-renews monthly</p>
                        </CardContent>
                    </Card>

                    <Card className="border-none bg-slate-50 shadow-sm">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium text-slate-600 flex items-center gap-2">
                                <Calendar className="h-4 w-4" />
                                Next Billing Date
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-lg font-bold">
                                {subscription.endDate ? new Date(subscription.endDate).toLocaleDateString() : 'N/A'}
                            </p>
                            <p className="text-sm text-slate-500">Monthly renewal</p>
                        </CardContent>
                    </Card>

                    <Card className="border-none bg-slate-50 shadow-sm">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium text-slate-600 flex items-center gap-2">
                                <ShieldCheck className="h-4 w-4" />
                                Membership Usage
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-lg font-bold">Unlimited</p>
                            <p className="text-sm text-slate-500">Based on {subscription.plan.name} plan</p>
                        </CardContent>
                    </Card>
                </div>
            )}

            {/* Plan Options */}
            <div className="space-y-6">
                <div className="text-center space-y-2">
                    <h2 className="text-2xl font-bold">Choose a Plan</h2>
                    <p className="text-slate-500">Securely scale your church operations with our industry-leading tools.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 py-4">
                    {plans.map((plan) => (
                        <PlanCard
                            key={plan.id}
                            name={plan.name}
                            price={plan.price}
                            interval={plan.interval}
                            features={JSON.parse(plan.features || "[]")}
                            isCurrent={subscription?.planId === plan.id}
                            isPopular={plan.name === "PRO"}
                            onSelect={() => handleSelectPlan(plan.id, plan.name)}
                            loading={actionLoading === plan.id}
                        />
                    ))}
                </div>
            </div>

            {/* Footer Notice */}
            <footer className="bg-slate-50 rounded-2xl p-6 text-center text-sm text-slate-500">
                <p>Transactions are processed securely via Stripe. By subscribing, you agree to our Terms of Service.</p>
            </footer>
        </div>
    );
}
