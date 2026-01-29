"use client";

import { useState } from "react";
import { CreditCard, Heart, ChevronLeft, Lock, Loader2, CheckCircle, Wallet } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createTransaction } from "@/app/actions/finance";

export default function GivePage() {
    const router = useRouter();
    const [amount, setAmount] = useState("");
    const [type, setType] = useState("TITHE");
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);

    const presets = [50, 100, 200, 500, 1000];

    const handleGive = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        // Simulate Stripe Processing Time
        await new Promise(r => setTimeout(r, 2000));

        // Create transaction record in DB
        // In a real app, this would happen via Webhook AFTER Stripe confirms payment
        await createTransaction({
            amount: parseFloat(amount),
            type,
            category: "INCOME",
            description: "Online Donation (Stripe)",
            paymentMethod: "STRIPE"
        });

        setLoading(false);
        setStep(3); // Success
        toast.success("Thank you for your generosity!");
    };

    return (
        <div className="min-h-screen bg-[#0f172a] text-slate-200 p-6 pb-24">
            {/* Header */}
            <div className="flex items-center gap-4 mb-8">
                <Link href="/app" className="p-2 bg-slate-800 rounded-full text-slate-400 hover:text-white transition-colors">
                    <ChevronLeft className="w-6 h-6" />
                </Link>
                <div className="flex items-center gap-2">
                    <Heart className="w-6 h-6 text-rose-500 fill-rose-500" />
                    <h1 className="text-xl font-bold text-white">Give Online</h1>
                </div>
            </div>

            <div className="max-w-md mx-auto">
                {step === 1 && (
                    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="text-center space-y-2">
                            <p className="text-slate-400 text-sm">Enter amount to give</p>
                            <div className="relative inline-block">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl text-slate-500 font-bold">$</span>
                                <input
                                    type="number"
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                    className="w-full bg-transparent border-b-2 border-slate-700 focus:border-indigo-500 text-5xl font-bold text-center py-4 text-white outline-none placeholder:text-slate-800 transition-colors"
                                    placeholder="0"
                                    autoFocus
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-3 gap-3">
                            {presets.map(amt => (
                                <button
                                    key={amt}
                                    onClick={() => setAmount(amt.toString())}
                                    className={`py-3 rounded-xl font-bold text-sm transition-all ${amount === amt.toString() ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/30" : "bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white"}`}
                                >
                                    ${amt}
                                </button>
                            ))}
                        </div>

                        <div className="space-y-3">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Giving Type</label>
                            <div className="grid grid-cols-2 gap-3">
                                {[
                                    { id: "TITHE", label: "Tithe (10%)" },
                                    { id: "OFFERING", label: "Offering" },
                                    { id: "SEED_FAITH", label: "Seed Faith" },
                                    { id: "PROJECT", label: "Building Project" }
                                ].map(t => (
                                    <button
                                        key={t.id}
                                        onClick={() => setType(t.id)}
                                        className={`p-4 rounded-xl border text-left transition-all ${type === t.id ? "bg-indigo-500/10 border-indigo-500 text-indigo-400" : "bg-slate-800/50 border-transparent text-slate-400 hover:bg-slate-800"}`}
                                    >
                                        <div className={`w-4 h-4 rounded-full border-2 mb-2 ${type === t.id ? "border-indigo-500 bg-indigo-500" : "border-slate-600"}`} />
                                        <span className="font-bold text-sm">{t.label}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        <button
                            onClick={() => { if (amount) setStep(2) }}
                            disabled={!amount || parseFloat(amount) <= 0}
                            className="w-full bg-gradient-to-r from-indigo-600 to-violet-600 p-4 rounded-xl font-bold text-white shadow-lg shadow-indigo-900/30 disabled:opacity-50 disabled:shadow-none transition-all active:scale-[0.98]"
                        >
                            Continue
                        </button>
                    </div>
                )}

                {step === 2 && (
                    <form onSubmit={handleGive} className="space-y-6 animate-in slide-in-from-right-8 duration-500">
                        <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="font-bold text-white flex items-center gap-2">
                                    <CreditCard className="w-5 h-5 text-indigo-400" />
                                    Payment Method
                                </h3>
                                <div className="flex gap-2 opacity-50">
                                    <div className="w-8 h-5 bg-slate-600 rounded" />
                                    <div className="w-8 h-5 bg-slate-600 rounded" />
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Card Number</label>
                                    <div className="relative">
                                        <input
                                            required placeholder="0000 0000 0000 0000"
                                            className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 pl-10 text-white focus:outline-none focus:border-indigo-500"
                                        />
                                        <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-3.5" />
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Expiry</label>
                                        <input
                                            required placeholder="MM/YY"
                                            className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-white focus:outline-none focus:border-indigo-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-500 uppercase mb-2">CVC</label>
                                        <input
                                            required placeholder="123"
                                            className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-white focus:outline-none focus:border-indigo-500"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 text-xs text-slate-500 justify-center">
                            <Lock className="w-3 h-3" />
                            Payments are secure and encrypted.
                        </div>

                        <button
                            disabled={loading}
                            className="w-full bg-emerald-600 hover:bg-emerald-500 p-4 rounded-xl font-bold text-white shadow-lg shadow-emerald-900/30 transition-all flex items-center justify-center gap-2"
                        >
                            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : `Give $${amount}`}
                        </button>
                        <button type="button" onClick={() => setStep(1)} className="w-full text-slate-500 text-sm py-2">Back</button>
                    </form>
                )}

                {step === 3 && (
                    <div className="text-center py-12 animate-in zoom-in-95 duration-500">
                        <div className="w-24 h-24 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                            <CheckCircle className="w-12 h-12 text-emerald-500" />
                        </div>
                        <h2 className="text-2xl font-bold text-white mb-2">Giving Successful!</h2>
                        <p className="text-slate-400 mb-8 max-w-[200px] mx-auto">
                            Thank you for your gift of <span className="text-white font-bold">${amount}</span>. A receipt has been sent to your email.
                        </p>

                        <Link href="/app" className="block w-full bg-slate-800 border border-slate-700 p-4 rounded-xl font-bold text-white hover:bg-slate-700 transition-colors">
                            Return Home
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
}
