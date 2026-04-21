import { getBillingDashboardStats } from "@/app/actions/super-admin";
import Link from "next/link";
import {
    CreditCard,
    TrendingUp,
    ChevronRight,
    Activity,
    ShieldAlert,
    Clock,
    CheckCircle2
} from "lucide-react";

function formatCurrency(amount: number) {
    return new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' }).format(amount);
}

export default async function SuperAdminBillingPage() {
    const stats = await getBillingDashboardStats();

    if (!stats) return (
        <div className="flex h-screen items-center justify-center text-white">
            Unauthorized or Error Loading Stats
        </div>
    );

    const cards = [
        { label: "Estimated MRR", value: formatCurrency(stats.mrr), icon: CreditCard, color: "text-emerald-500", bg: "bg-emerald-500/10" },
        { label: "Active Paid Subs", value: stats.activePaid, icon: CheckCircle2, color: "text-blue-500", bg: "bg-blue-500/10" },
        { label: "Active Trials", value: stats.activeTrials, icon: Clock, color: "text-amber-500", bg: "bg-amber-500/10" },
        { label: "Expired Accounts", value: stats.expiredSubs, icon: ShieldAlert, color: "text-rose-500", bg: "bg-rose-500/10" },
    ];

    return (
        <div className="p-8 max-w-7xl mx-auto">
            <div className="flex items-center gap-4 mb-8">
                <Link href="/super-admin" className="text-white/50 hover:text-white transition-colors">
                    Dashboard
                </Link>
                <ChevronRight className="w-4 h-4 text-white/30" />
                <h1 className="text-3xl font-bold text-white">Billing & Subscriptions</h1>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                {cards.map((card, index) => (
                    <div
                        key={card.label}
                        className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[2rem] p-6 transition-all duration-300 hover:scale-[1.02] hover:bg-white/[0.08] hover:border-white/20 group animate-in fade-in slide-in-from-bottom-4"
                        style={{ animationDelay: `${index * 100}ms` }}
                    >
                        <div className={`p-4 rounded-2xl ${card.bg} w-14 h-14 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500`}>
                            <card.icon className={`h-7 w-7 ${card.color}`} />
                        </div>
                        <p className="text-white/40 text-sm font-semibold tracking-wide mb-1 uppercase">{card.label}</p>
                        <h2 className="text-4xl font-bold text-white tracking-tight">{card.value}</h2>
                    </div>
                ))}
            </div>

            {/* Main Content Sections */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* All Subscriptions List */}
                <div className="lg:col-span-2 bg-[#111] border border-white/10 rounded-2xl overflow-hidden flex flex-col h-[600px]">
                    <div className="px-8 py-6 border-b border-white/10 flex justify-between items-center bg-white/[0.02]">
                        <h2 className="text-xl font-bold text-white">Active Tenants</h2>
                    </div>
                    <div className="divide-y divide-white/5 overflow-y-auto flex-1">
                        {stats.subscriptions.map((sub: any) => (
                            <div key={sub.id} className="px-8 py-4 flex items-center justify-between hover:bg-white/[0.02] transition-colors">
                                <div className="flex items-center gap-4">
                                    <div className="h-10 w-10 bg-white/5 rounded-lg flex items-center justify-center font-bold text-white uppercase">
                                        {sub.tenant.name.substring(0, 2)}
                                    </div>
                                    <div>
                                        <h3 className="text-white font-medium">{sub.tenant.name}</h3>
                                        <div className="flex items-center gap-2 mt-1">
                                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase tracking-wider ${
                                                sub.status === "ACTIVE" ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" :
                                                sub.status === "TRIALING" ? "bg-amber-500/10 text-amber-500 border-amber-500/20" :
                                                "bg-rose-500/10 text-rose-500 border-rose-500/20"
                                            }`}>
                                                {sub.status}
                                            </span>
                                            <span className="text-xs text-white/40">{sub.plan?.name}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-sm text-white font-medium">
                                        {formatCurrency(Number(sub.plan?.price || 0))} / {sub.billingCycle === "ANNUAL" ? "yr" : "mo"}
                                    </p>
                                    <p className="text-xs text-white/40">
                                        Renews: {new Date(sub.currentPeriodEnd).toLocaleDateString()}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Recent Invoices Widget */}
                <div className="bg-[#111] border border-white/10 rounded-2xl p-8 flex flex-col h-[600px]">
                    <div className="flex items-center gap-2 text-white mb-6">
                        <TrendingUp className="h-5 w-5 text-emerald-500" />
                        <h2 className="text-lg font-bold">Recent Payments</h2>
                    </div>
                    <div className="space-y-4 overflow-y-auto pr-2 flex-1">
                        {stats.recentInvoices.length === 0 ? (
                            <p className="text-white/40 text-sm text-center py-10">No recent payments to display.</p>
                        ) : (
                            stats.recentInvoices.map((inv: any) => (
                                <div key={inv.id} className="p-4 bg-white/5 rounded-xl border border-white/5 hover:border-white/10 transition-colors">
                                    <div className="flex justify-between items-start mb-2">
                                        <h4 className="text-white text-sm font-medium line-clamp-1">{inv.tenant?.name}</h4>
                                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded uppercase ${
                                            inv.status === "PAID" ? "bg-emerald-500/20 text-emerald-400" :
                                            inv.status === "PENDING" ? "bg-amber-500/20 text-amber-400" :
                                            "bg-rose-500/20 text-rose-400"
                                        }`}>
                                            {inv.status}
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center mt-2 pt-2 border-t border-white/5">
                                        <span className="text-white/40 text-[11px]">{new Date(inv.createdAt).toLocaleDateString()}</span>
                                        <span className="text-emerald-400 font-bold text-sm">{formatCurrency(Number(inv.amount))}</span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
}
