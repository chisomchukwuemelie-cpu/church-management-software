"use client";

import { useState, useTransition } from "react";
import { initiateUpgrade, cancelSubscription } from "@/app/actions/billing";
import { PaymentChannels } from "@/components/billing/PaymentChannels";
import {
    CreditCard, Zap, Clock, XCircle, BarChart3,
    CheckCircle2, AlertTriangle, ChevronRight, Loader2
} from "lucide-react";
import { cn } from "@/lib/utils";

type Plan = {
    id: string; name: string; slug: string; description: string | null;
    price: any; billingCycle: string; durationDays: number; memberLimit: number;
    smsUnits: number; features: string; isActive: boolean; isFeatured: boolean;
};
type Subscription = {
    id: string; status: string; billingCycle: string;
    trialStartedAt: Date; trialEndsAt: Date | null;
    currentPeriodStart: Date; currentPeriodEnd: Date | null;
    autoRenew: boolean; cancelAtPeriodEnd: boolean; cancelledAt: Date | null;
    smsAllocated: number; smsUsed: number; plan: Plan; invoices: Invoice[];
} | null;
type Invoice = {
    id: string; amount: any; currency: string; status: string;
    dueDate: Date; paidAt: Date | null; description: string | null;
    reference: string | null; plan: Plan; createdAt: Date;
};

type Props = { subscription: Subscription; plans: Plan[]; invoices: Invoice[] };

const STATUS_CONFIG: Record<string, { label: string; className: string }> = {
    TRIALING: { label: "Free Trial",  className: "bg-violet-500/10 text-violet-400 border-violet-500/20" },
    ACTIVE:   { label: "Active",      className: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" },
    PAST_DUE: { label: "Past Due",    className: "bg-amber-500/10 text-amber-400 border-amber-500/20" },
    CANCELLED:{ label: "Cancelled",   className: "bg-red-500/10 text-red-400 border-red-500/20" },
    EXPIRED:  { label: "Expired",     className: "bg-slate-500/10 text-slate-400 border-slate-500/20" },
};

const INVOICE_STATUS_CONFIG: Record<string, { label: string; className: string }> = {
    PENDING: { label: "Pending", className: "bg-amber-500/10 text-amber-400 border-amber-500/20" },
    PAID:    { label: "Paid",    className: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" },
    FAILED:  { label: "Failed",  className: "bg-red-500/10 text-red-400 border-red-500/20" },
    VOIDED:  { label: "Voided",  className: "bg-slate-500/10 text-slate-400 border-slate-500/20" },
};

function formatNGN(amount: any) {
    return `₦${Number(amount).toLocaleString("en-NG")}`;
}
function daysRemaining(date: Date | null) {
    if (!date) return null;
    return Math.max(0, Math.ceil((new Date(date).getTime() - Date.now()) / 86400000));
}
function formatDate(date: Date | null) {
    if (!date) return "N/A";
    return new Date(date).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}

type Tab = "overview" | "plans" | "history";
const TABS: { id: Tab; label: string; icon: React.ElementType }[] = [
    { id: "overview", label: "Overview",  icon: BarChart3 },
    { id: "plans",    label: "Plans",     icon: Zap },
    { id: "history",  label: "History",   icon: CreditCard },
];

export default function BillingClient({ subscription, plans, invoices }: Props) {
    const [isPending, startTransition] = useTransition();
    const [upgrading, setUpgrading] = useState<string | null>(null);
    const [cancelling, setCancelling] = useState(false);
    const [activeTab, setActiveTab] = useState<Tab>("overview");
    const [showCancelConfirm, setShowCancelConfirm] = useState(false);
    const [toastMsg, setToastMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

    const plan = subscription?.plan;
    const status = subscription?.status ?? "TRIALING";
    const statusCfg = STATUS_CONFIG[status] ?? STATUS_CONFIG["ACTIVE"];
    const trialDaysLeft = daysRemaining(subscription?.trialEndsAt ?? null);
    const periodDaysLeft = daysRemaining(subscription?.currentPeriodEnd ?? null);

    const trialTotal = 30;
    const trialUsed = trialTotal - (trialDaysLeft ?? trialTotal);
    const trialPercent = Math.min(100, Math.round((trialUsed / trialTotal) * 100));

    const smsAllocated = subscription?.smsAllocated ?? 0;
    const smsUsed = subscription?.smsUsed ?? 0;
    const smsPercent = smsAllocated > 0 ? Math.min(100, Math.round((smsUsed / smsAllocated) * 100)) : 0;
    const isAnnual = subscription?.billingCycle === "ANNUAL";

    function showToast(type: "success" | "error", text: string) {
        setToastMsg({ type, text });
        setTimeout(() => setToastMsg(null), 4000);
    }

    function handleUpgrade(slug: string) {
        setUpgrading(slug);
        startTransition(async () => {
            const result = await initiateUpgrade(slug);
            if ("url" in result && result.url) window.location.href = result.url;
            else if ("error" in result) { showToast("error", result.error ?? "Something went wrong"); setUpgrading(null); }
        });
    }

    function handleCancel() {
        setCancelling(true);
        startTransition(async () => {
            const result = await cancelSubscription();
            if ("success" in result) showToast("success", "Subscription will cancel at period end.");
            else showToast("error", (result as any).error ?? "Something went wrong");
            setCancelling(false);
            setShowCancelConfirm(false);
        });
    }

    return (
        <div className="max-w-5xl mx-auto px-4 py-8 pb-16">

            {/* Toast */}
            {toastMsg && (
                <div className={cn(
                    "fixed top-5 right-5 z-[9999] px-5 py-3.5 rounded-2xl text-sm font-semibold backdrop-blur-xl border shadow-2xl",
                    toastMsg.type === "success"
                        ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-400"
                        : "bg-red-500/15 border-red-500/30 text-red-400"
                )}>
                    {toastMsg.type === "success" ? "✅" : "❌"} {toastMsg.text}
                </div>
            )}

            {/* Header */}
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-white">Billing & Subscription</h1>
                <p className="text-slate-500 text-sm mt-1">Manage your Rhema Suite plan, usage and payment history.</p>
            </div>

            {/* Tabs */}
            <div className="flex gap-1 mb-8 bg-white/[0.04] rounded-xl p-1 w-fit border border-white/[0.06]">
                {TABS.map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={cn(
                            "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
                            activeTab === tab.id
                                ? "bg-white/10 text-white shadow-sm"
                                : "text-slate-500 hover:text-slate-300"
                        )}
                    >
                        <tab.icon className="w-4 h-4" />
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* ─── OVERVIEW TAB ─── */}
            {activeTab === "overview" && (
                <div className="space-y-6">
                    {/* Current Plan Card */}
                    <div className="bg-gradient-to-br from-[#11111f] to-[#1a1730] border border-violet-500/20 rounded-2xl p-6 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-72 h-72 bg-violet-500/5 rounded-full blur-3xl pointer-events-none" />

                        <div className="flex justify-between items-start flex-wrap gap-4 relative">
                            <div>
                                <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-widest mb-2">Current Plan</p>
                                <h2 className="text-3xl font-bold text-white mb-1">{plan?.name ?? "No Plan"}</h2>
                                <p className="text-slate-500 text-sm max-w-sm">{plan?.description ?? "Start your free trial to unlock full access."}</p>
                            </div>
                            <div className="flex flex-col items-end gap-2">
                                <span className={cn("px-3 py-1 rounded-full text-xs font-semibold border", statusCfg.className)}>
                                    {statusCfg.label}
                                </span>
                                {subscription?.cancelAtPeriodEnd && (
                                    <span className="px-3 py-1 rounded-full text-xs border bg-red-500/10 text-red-400 border-red-500/20">
                                        Cancels {formatDate(subscription.currentPeriodEnd)}
                                    </span>
                                )}
                            </div>
                        </div>

                        {/* Stats row */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 relative">
                            {[
                                { label: "Price",        value: plan ? (Number(plan.price) === 0 ? "Free" : `${formatNGN(plan.price)}/${plan.billingCycle === "ANNUAL" ? "yr" : "mo"}`) : "N/A" },
                                { label: "Period Ends",  value: formatDate(subscription?.currentPeriodEnd ?? null) },
                                { label: "Member Limit", value: plan ? (plan.memberLimit >= 999999 ? "Unlimited" : plan.memberLimit.toLocaleString()) : "—" },
                                { label: "SMS Balance",  value: smsAllocated > 0 ? `${(smsAllocated - smsUsed).toLocaleString()} / ${smsAllocated.toLocaleString()}` : "Pending" },
                            ].map(stat => (
                                <div key={stat.label} className="bg-white/[0.04] rounded-xl px-4 py-3 border border-white/[0.06]">
                                    <p className="text-[11px] text-slate-500 uppercase tracking-wider mb-1">{stat.label}</p>
                                    <p className="text-white font-semibold text-sm">{stat.value}</p>
                                </div>
                            ))}
                        </div>

                        {/* Actions */}
                        <div className="flex flex-wrap gap-3 mt-6 relative">
                            <button
                                onClick={() => setActiveTab("plans")}
                                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20"
                            >
                                <Zap className="w-4 h-4" /> Upgrade Plan
                            </button>
                            {subscription && !subscription.cancelAtPeriodEnd && status === "ACTIVE" && (
                                <button
                                    onClick={() => setShowCancelConfirm(true)}
                                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-500/8 text-red-400 border border-red-500/20 text-sm font-medium hover:bg-red-500/15 transition-colors"
                                >
                                    <XCircle className="w-4 h-4" /> Cancel Subscription
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Usage Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {status === "TRIALING" && (
                            <div className="bg-white/[0.03] border border-white/[0.07] rounded-2xl p-5">
                                <div className="flex items-center gap-2 mb-4">
                                    <Clock className="w-4 h-4 text-violet-400" />
                                    <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-widest">Trial Progress</p>
                                </div>
                                <div className="flex justify-between mb-2">
                                    <span className="text-white font-semibold text-sm">Day {trialUsed} of 30</span>
                                    <span className={cn("text-sm font-semibold", (trialDaysLeft ?? 99) < 7 ? "text-red-400" : "text-violet-400")}>
                                        {trialDaysLeft} days left
                                    </span>
                                </div>
                                <div className="h-2 bg-white/[0.07] rounded-full overflow-hidden">
                                    <div className="h-full bg-gradient-to-r from-violet-600 to-violet-400 rounded-full transition-all duration-1000" style={{ width: `${trialPercent}%` }} />
                                </div>
                                <p className="text-slate-600 text-xs mt-3">Trial ends {formatDate(subscription?.trialEndsAt ?? null)}</p>
                            </div>
                        )}

                        <div className={cn("bg-white/[0.03] border border-white/[0.07] rounded-2xl p-5", status !== "TRIALING" && "sm:col-span-2")}>
                            <div className="flex items-center gap-2 mb-4">
                                <BarChart3 className="w-4 h-4 text-sky-400" />
                                <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-widest">SMS Usage This Period</p>
                            </div>
                            <div className="flex justify-between mb-2">
                                <span className="text-white font-semibold text-sm">{smsUsed.toLocaleString()} used</span>
                                <span className="text-sky-400 font-semibold text-sm">{smsAllocated.toLocaleString()} allocated</span>
                            </div>
                            <div className="h-2 bg-white/[0.07] rounded-full overflow-hidden">
                                <div className={cn("h-full rounded-full transition-all duration-1000", smsPercent > 80 ? "bg-gradient-to-r from-amber-500 to-red-500" : "bg-gradient-to-r from-sky-600 to-sky-400")}
                                    style={{ width: `${smsPercent}%` }} />
                            </div>
                            <p className="text-slate-600 text-xs mt-3">
                                {Math.max(0, smsAllocated - smsUsed).toLocaleString()} units remaining
                                &nbsp;·&nbsp;
                                {isAnnual ? "416 auto-credited on 1st of each month" : "500 units credited on each payment"}
                            </p>
                        </div>

                        {status !== "TRIALING" && (
                            <div className="sm:col-start-1 bg-white/[0.03] border border-white/[0.07] rounded-2xl p-5">
                                <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-widest mb-3">Billing Cycle</p>
                                <p className="text-3xl font-bold text-white">{periodDaysLeft ?? "—"} <span className="text-lg font-normal text-slate-500">days</span></p>
                                <p className="text-slate-500 text-sm mt-1">until next billing</p>
                                <p className="text-slate-600 text-xs mt-3">Renews {formatDate(subscription?.currentPeriodEnd ?? null)}</p>
                            </div>
                        )}
                    </div>

                    <PaymentChannels />
                </div>
            )}

            {/* ─── PLANS TAB ─── */}
            {activeTab === "plans" && (
                <div>
                    <p className="text-slate-500 text-sm mb-6">Choose the plan that best fits your church's needs.</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {plans.map((p) => {
                            const isCurrent = plan?.slug === p.slug;
                            const featureList: string[] = JSON.parse(p.features || "[]");
                            const priceNum = Number(p.price);

                            return (
                                <div
                                    key={p.id}
                                    className={cn(
                                        "rounded-2xl p-6 relative border transition-all",
                                        p.isFeatured
                                            ? "bg-gradient-to-br from-primary/15 to-violet-600/10 border-primary/30"
                                            : isCurrent
                                                ? "bg-white/[0.04] border-emerald-500/30"
                                                : "bg-white/[0.03] border-white/[0.07] hover:border-white/15"
                                    )}
                                >
                                    {p.isFeatured && (
                                        <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-primary text-white text-[11px] font-bold whitespace-nowrap">
                                            ⭐ Best Value
                                        </div>
                                    )}
                                    {isCurrent && (
                                        <div className="absolute top-4 right-4 px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 text-[11px] font-semibold border border-emerald-500/20">
                                            Current
                                        </div>
                                    )}

                                    <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-widest mb-2">
                                        {p.billingCycle === "TRIAL" ? "30-Day Trial" : p.billingCycle === "ANNUAL" ? "Annual" : "Monthly"}
                                    </p>
                                    <h3 className="text-xl font-bold text-white mb-2">{p.name}</h3>
                                    <div className="mb-3">
                                        <span className="text-3xl font-bold text-white">
                                            {priceNum === 0 ? "Free" : formatNGN(priceNum)}
                                        </span>
                                        {priceNum > 0 && (
                                            <span className="text-slate-500 text-sm">/{p.billingCycle === "ANNUAL" ? "year" : "month"}</span>
                                        )}
                                    </div>
                                    <p className="text-slate-500 text-[13px] mb-5 leading-relaxed">{p.description}</p>

                                    <ul className="space-y-2 mb-6">
                                        {featureList.map((feat, i) => (
                                            <li key={i} className="flex items-start gap-2 text-[13px] text-slate-300">
                                                <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                                                {feat}
                                            </li>
                                        ))}
                                    </ul>

                                    <button
                                        onClick={() => !isCurrent && p.slug !== "TRIAL" && handleUpgrade(p.slug)}
                                        disabled={isCurrent || isPending || p.slug === "TRIAL"}
                                        className={cn(
                                            "w-full py-2.5 rounded-xl text-sm font-semibold transition-all flex items-center justify-center gap-2",
                                            isCurrent
                                                ? "bg-emerald-500/10 text-emerald-400 cursor-default"
                                                : p.isFeatured
                                                    ? "bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/20"
                                                    : p.slug === "TRIAL"
                                                        ? "bg-white/[0.05] text-slate-500 cursor-default"
                                                        : "bg-white/[0.07] hover:bg-white/15 text-white",
                                            upgrading && upgrading !== p.slug ? "opacity-40" : ""
                                        )}
                                    >
                                        {upgrading === p.slug ? (
                                            <><Loader2 className="w-4 h-4 animate-spin" /> Redirecting...</>
                                        ) : isCurrent ? (
                                            <><CheckCircle2 className="w-4 h-4" /> Current Plan</>
                                        ) : p.slug === "TRIAL" ? (
                                            "Trial Only"
                                        ) : (
                                            <>Upgrade to {p.name} <ChevronRight className="w-4 h-4" /></>
                                        )}
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                    <p className="text-slate-600 text-xs mt-5 text-center">
                        🔒 Secure payment via Paystack. All prices in Nigerian Naira (₦). Annual plan billed once per year.
                    </p>
                </div>
            )}

            {/* ─── HISTORY TAB ─── */}
            {activeTab === "history" && (
                <div>
                    {invoices.length === 0 ? (
                        <div className="text-center py-20 bg-white/[0.02] rounded-2xl border border-white/[0.06]">
                            <CreditCard className="w-10 h-10 text-slate-700 mx-auto mb-3" />
                            <p className="text-slate-500 font-medium">No payment history yet.</p>
                            <p className="text-slate-600 text-sm mt-1">Invoices will appear here after your first payment.</p>
                        </div>
                    ) : (
                        <div className="bg-white/[0.02] rounded-2xl border border-white/[0.06] overflow-hidden">
                            <div className="px-6 py-4 border-b border-white/[0.06] bg-white/[0.02]">
                                <h2 className="text-white font-semibold">Payment History</h2>
                            </div>
                            <div className="divide-y divide-white/[0.04]">
                                {invoices.map((inv) => {
                                    const sc = INVOICE_STATUS_CONFIG[inv.status] ?? INVOICE_STATUS_CONFIG["PENDING"];
                                    return (
                                        <div key={inv.id} className="flex items-center justify-between px-6 py-4 hover:bg-white/[0.02] transition-colors gap-4">
                                            <div className="min-w-0">
                                                <p className="text-white font-medium text-sm truncate">{inv.description ?? "Subscription Payment"}</p>
                                                <p className="text-slate-500 text-xs mt-0.5">{formatDate(inv.createdAt)} · {inv.plan.name}</p>
                                            </div>
                                            <div className="flex items-center gap-4 flex-shrink-0">
                                                <span className={cn("px-2.5 py-0.5 rounded-full text-[11px] font-semibold border", sc.className)}>
                                                    {sc.label}
                                                </span>
                                                <span className="text-white font-bold text-sm">{formatNGN(inv.amount)}</span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Cancel Confirm Modal */}
            {showCancelConfirm && (
                <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[9000] flex items-center justify-center p-4">
                    <div className="bg-[#0f0f1a] border border-white/10 rounded-2xl p-8 max-w-md w-full shadow-2xl shadow-black/60">
                        <div className="flex flex-col items-center text-center">
                            <div className="w-12 h-12 bg-amber-500/10 rounded-2xl flex items-center justify-center mb-5">
                                <AlertTriangle className="w-6 h-6 text-amber-400" />
                            </div>
                            <h2 className="text-xl font-bold text-white mb-2">Cancel Subscription?</h2>
                            <p className="text-slate-500 text-sm leading-relaxed mb-6">
                                Your plan stays active until{" "}
                                <strong className="text-white">{formatDate(subscription?.currentPeriodEnd ?? null)}</strong>.
                                After that, you'll lose access to premium features.
                            </p>
                        </div>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setShowCancelConfirm(false)}
                                className="flex-1 py-2.5 border border-white/10 text-white rounded-xl text-sm font-medium hover:bg-white/5 transition-colors"
                            >
                                Keep Plan
                            </button>
                            <button
                                onClick={handleCancel}
                                disabled={cancelling}
                                className="flex-1 py-2.5 bg-red-500/10 text-red-400 border border-red-500/20 rounded-xl text-sm font-semibold hover:bg-red-500/20 transition-colors flex items-center justify-center gap-2"
                            >
                                {cancelling ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                                {cancelling ? "Cancelling..." : "Yes, Cancel"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
