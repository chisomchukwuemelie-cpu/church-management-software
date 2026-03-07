
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Check, Loader2, Sparkles, CreditCard, Globe, Zap } from "lucide-react";
import { toast } from "sonner";
import { createCheckoutSession } from "@/app/actions/subscription";
import { PaymentGateway } from "@/lib/payments/factory";

interface Plan {
    id: string;
    name: string;
    price: number;
    interval: string;
    features: string | null;
}

interface PricingTableProps {
    plans: Plan[];
    currentPlanId?: string;
    userEmail: string;
}

export function PricingTable({ plans, currentPlanId, userEmail }: PricingTableProps) {
    const [loading, setLoading] = useState<string | null>(null);
    const [selectedGateway, setSelectedGateway] = useState<PaymentGateway>("PAYSTACK");

    const handleUpgrade = async (plan: Plan) => {
        setLoading(plan.id);

        try {
            const result = await createCheckoutSession(plan.id, selectedGateway);

            if ('error' in result && result.error) {
                toast.error(result.error);
                setLoading(null);
                return;
            }

            if (result.data?.url) {
                window.location.href = result.data.url;
            } else {
                toast.error("Failed to start payment");
            }

        } catch (error) {
            toast.error("Something went wrong");
        } finally {
            if (!window.location.href?.includes("paystack") &&
                !window.location.href?.includes("stripe") &&
                !window.location.href?.includes("flutterwave")) {
                setLoading(null);
            }
        }
    };

    return (
        <div className="space-y-12">
            {/* Global Gateway Selector */}
            <div className="flex flex-col items-center gap-4">
                <p className="text-sm font-bold text-slate-500 uppercase tracking-widest">Select Payment Method</p>
                <div className="flex p-1 bg-slate-100 rounded-2xl border border-slate-200 shadow-sm">
                    {[
                        { id: "PAYSTACK", name: "Paystack", icon: Zap, color: "text-emerald-500" },
                        { id: "STRIPE", name: "Stripe", icon: Globe, color: "text-indigo-500" },
                        { id: "FLUTTERWAVE", name: "Flutterwave", icon: CreditCard, color: "text-orange-500" }
                    ].map((g) => (
                        <button
                            key={g.id}
                            onClick={() => setSelectedGateway(g.id as PaymentGateway)}
                            className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm transition-all ${selectedGateway === g.id
                                ? "bg-white text-slate-900 shadow-md ring-1 ring-slate-200"
                                : "text-slate-500 hover:text-slate-700"
                                }`}
                        >
                            <g.icon className={`h-4 w-4 ${selectedGateway === g.id ? g.color : "text-slate-400"}`} />
                            {g.name}
                        </button>
                    ))}
                </div>
            </div>

            <div className="grid gap-8 lg:grid-cols-3">
                {plans.map((plan) => {
                    const isCurrent = currentPlanId === plan.id;
                    const features = plan.features ? JSON.parse(plan.features as string) : [];
                    const isPremium = plan.name === 'PREMIUM';

                    return (
                        <div
                            key={plan.id}
                            className={`group relative flex flex-col p-8 rounded-[2.5rem] transition-all duration-500 hover:scale-[1.02] border ${isPremium
                                ? 'bg-[#0f172a] text-white border-indigo-500/50 shadow-2xl shadow-indigo-500/20'
                                : 'bg-white text-slate-900 border-slate-200 hover:border-indigo-200 hover:shadow-xl'
                                }`}
                        >
                            {isPremium && (
                                <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1.5 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-full text-[10px] font-bold tracking-widest uppercase flex items-center gap-2 shadow-lg">
                                    <Sparkles size={12} /> Most Popular
                                </div>
                            )}

                            <div className="mb-8">
                                <h3 className={`text-sm font-bold tracking-widest uppercase mb-4 ${isPremium ? 'text-indigo-400' : 'text-slate-500'}`}>
                                    {plan.name}
                                </h3>
                                <div className="flex items-baseline gap-1">
                                    <span className="text-5xl font-extrabold tracking-tight">${plan.price}</span>
                                    <span className={`text-sm font-medium ${isPremium ? 'text-slate-400' : 'text-slate-500'}`}>/{plan.interval.toLowerCase()}</span>
                                </div>
                            </div>

                            <div className={`h-px w-full mb-8 ${isPremium ? 'bg-white/10' : 'bg-slate-100'}`} />

                            <ul className="space-y-4 mb-10 flex-1">
                                {features.map((feature: string, i: number) => (
                                    <li key={i} className="flex items-start gap-3">
                                        <div className={`mt-1 h-5 w-5 rounded-full flex items-center justify-center shrink-0 ${isPremium ? 'bg-indigo-500/20 text-indigo-400' : 'bg-indigo-50 text-indigo-600'}`}>
                                            <Check className="h-3 w-3" />
                                        </div>
                                        <span className={`text-sm font-medium ${isPremium ? 'text-slate-300' : 'text-slate-600'}`}>{feature}</span>
                                    </li>
                                ))}
                            </ul>

                            <Button
                                className={`w-full py-8 rounded-2xl font-bold transition-all text-base ${isCurrent
                                    ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20 hover:bg-emerald-500/20'
                                    : (isPremium
                                        ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-600/30 hover:shadow-indigo-600/50 hover:scale-[1.01]'
                                        : 'bg-slate-100 text-slate-900 hover:bg-slate-200 border-transparent')
                                    }`}
                                variant={isCurrent ? "outline" : "default"}
                                disabled={isCurrent || loading !== null}
                                onClick={() => handleUpgrade(plan)}
                            >
                                {loading === plan.id ? (
                                    <Loader2 className="h-5 w-5 animate-spin" />
                                ) : isCurrent ? (
                                    "Active Plan"
                                ) : (
                                    `Upgrade to ${plan.name}`
                                )}
                            </Button>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
