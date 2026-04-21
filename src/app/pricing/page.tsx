import { getPlans } from "@/app/actions/billing";
import Link from "next/link";
import { Church, Check } from "lucide-react";

export const metadata = {
    title: "Pricing | Rhema Suite — Church Management Platform",
    description: "Choose the right plan for your church. Start free for 30 days, then upgrade anytime.",
};

function formatNGN(amount: any) {
    const n = Number(amount);
    if (n === 0) return "Free";
    return `₦${n.toLocaleString("en-NG")}`;
}

export default async function PricingPage() {
    const plans = await getPlans();

    const PLAN_ICONS: Record<string, string> = {
        TRIAL: "🌱",
        MONTHLY: "⚡",
        ANNUAL: "👑",
    };

    return (
        <div className="min-h-screen bg-[#020617] text-white font-sans selection:bg-indigo-500/30 overflow-x-hidden relative">
            {/* Ambient Background Glows */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-primary/10 rounded-full blur-[120px]" />
                <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-indigo-600/10 rounded-full blur-[120px]" />
            </div>

            {/* Navigation */}
            <nav className="sticky top-0 z-[100] px-6 lg:px-8 py-4 flex justify-between items-center border-b border-white/5 bg-[#020617]/80 backdrop-blur-xl">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary to-indigo-500 flex items-center justify-center text-white shadow-lg shadow-primary/20">
                        <Church className="w-5 h-5" />
                    </div>
                    <span className="font-bold text-lg tracking-tight">Rhema Suite</span>
                </div>
                <div className="flex gap-6 items-center">
                    <Link href="/login" className="text-slate-400 font-semibold hover:text-white transition-colors text-sm">
                        Sign In
                    </Link>
                    <Link href="/register-church" className="bg-primary hover:bg-primary/90 text-primary-foreground px-5 py-2.5 rounded-xl font-bold text-sm transition-all shadow-lg shadow-primary/20 active:scale-95">
                        Get Started
                    </Link>
                </div>
            </nav>

            <div className="relative z-10">
                {/* Hero */}
                <div className="text-center px-6 pt-24 pb-16 max-w-3xl mx-auto flex flex-col items-center">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold tracking-widest uppercase mb-6">
                        <span className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse" /> Transparent Pricing
                    </div>
                    <h1 className="text-4xl md:text-6xl font-black tracking-tighter leading-tight text-white mb-6">
                        Plans for <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-primary to-indigo-400">Every Church</span>
                    </h1>
                    <p className="text-slate-400 text-lg md:text-xl font-medium leading-relaxed max-w-2xl">
                        From small home fellowships to global networks — Rhema Suite scales with your mission. Start free, upgrade when you're ready.
                    </p>
                </div>

                {/* Plans Grid */}
                <div className="max-w-[1000px] mx-auto px-6 pb-32 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 items-start">
                    {plans.map((plan) => {
                        const icon = PLAN_ICONS[plan.slug] ?? "📋";
                        const priceNum = Number(plan.price);
                        const features: string[] = JSON.parse(plan.features || "[]");
                        const isFeatured = plan.isFeatured;

                        return (
                            <div
                                key={plan.id}
                                className={`relative rounded-3xl p-8 transition-all duration-300 ${
                                    isFeatured
                                        ? "bg-slate-900/60 border border-primary/30 shadow-[0_32px_80px_rgba(37,99,235,0.15)] md:-translate-y-4 backdrop-blur-3xl"
                                        : "bg-white/5 border border-white/5 hover:border-white/10 hover:bg-white/[0.07] backdrop-blur-xl"
                                }`}
                            >
                                {isFeatured && (
                                    <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-gradient-to-r from-primary to-indigo-500 rounded-full px-4 py-1.5 text-[10px] font-black tracking-widest uppercase text-white shadow-lg shadow-primary/30 whitespace-nowrap">
                                        ⭐ Most Popular
                                    </div>
                                )}

                                <div className="flex items-center gap-4 mb-6">
                                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${
                                        isFeatured ? 'bg-primary/20 border border-primary/30' : 'bg-white/5 border border-white/10'
                                    }`}>
                                        {icon}
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-0.5">
                                            {plan.billingCycle === "TRIAL" ? "Free Trial" : plan.billingCycle}
                                        </p>
                                        <h2 className="text-white font-bold text-xl">{plan.name}</h2>
                                    </div>
                                </div>

                                <div className="mb-6">
                                    <div className="flex items-end gap-1">
                                        <span className="text-4xl md:text-5xl font-black text-white tracking-tight leading-none">
                                            {priceNum === 0 ? "Free" : `₦${(priceNum / 1000).toFixed(0)}k`}
                                        </span>
                                        {priceNum > 0 && (
                                            <span className="text-slate-400 text-sm font-semibold pb-1">
                                                /{plan.billingCycle === "ANNUAL" ? "year" : "month"}
                                            </span>
                                        )}
                                    </div>
                                    
                                    <div className="h-6 mt-2">
                                        {plan.billingCycle === "ANNUAL" && (
                                            <p className="text-primary text-xs font-bold">
                                                ≈ ₦{Math.round(priceNum / 12 / 1000)}k/month · Save ₦30,000 yearly
                                            </p>
                                        )}
                                        {plan.billingCycle === "TRIAL" && (
                                            <p className="text-emerald-400 text-xs font-bold">
                                                No credit card required
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <p className="text-slate-400 text-sm leading-relaxed mb-8 min-h-[40px]">
                                    {plan.description}
                                </p>

                                <ul className="flex flex-col gap-4 mb-8">
                                    {features.map((feat, i) => (
                                        <li key={i} className="flex items-start gap-3 text-sm text-slate-300 font-medium">
                                            <div className={`mt-0.5 rounded-full p-0.5 ${isFeatured ? 'bg-primary/20 text-primary' : 'bg-white/10 text-slate-400'}`}>
                                                <Check className="w-3 h-3 stroke-[3]" />
                                            </div>
                                            <span className="flex-1 leading-snug">{feat}</span>
                                        </li>
                                    ))}
                                </ul>

                                <Link
                                    href="/register-church"
                                    className={`block w-full py-4 rounded-xl text-center font-bold text-sm transition-all active:scale-[0.98] ${
                                        isFeatured
                                            ? "bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/25"
                                            : "bg-white/5 hover:bg-white/10 text-white border border-white/5"
                                    }`}
                                >
                                    {plan.billingCycle === "TRIAL" ? "Start Free Trial" : `Choose ${plan.name}`}
                                </Link>
                            </div>
                        );
                    })}
                </div>

                {/* FAQ / Trust Section */}
                <div className="border-t border-white/5 py-16 px-6 relative z-10 bg-slate-900/20">
                    <p className="text-slate-500 text-xs font-bold uppercase tracking-widest text-center mb-12">
                        🔒 Secured via Paystack &nbsp;·&nbsp; ₦ Naira Billing &nbsp;·&nbsp; Cancel Anytime
                    </p>
                    
                    <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 text-center md:text-left">
                        {[
                            { q: "Can I upgrade anytime?", a: "Yes — upgrade or downgrade seamlessly at any time from your billing dashboard." },
                            { q: "Is there a free trial?", a: "Every new church gets 30 days free on the Starter tier with zero commitments." },
                            { q: "What happens if I cancel?", a: "You keep access until the end of your billing period with absolutely no data loss." },
                        ].map((faq) => (
                            <div key={faq.q} className="bg-white/[0.02] border border-white/5 p-6 rounded-2xl">
                                <p className="text-slate-200 font-bold text-sm mb-2">{faq.q}</p>
                                <p className="text-slate-400 text-xs leading-relaxed">{faq.a}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
