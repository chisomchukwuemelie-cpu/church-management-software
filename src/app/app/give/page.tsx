"use client";

import { useState, useEffect } from "react";
import { CreditCard, Heart, ChevronLeft, Lock, Loader2, CheckCircle, Wallet, Calendar, ArrowRight, ShieldCheck, Zap } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import dynamic from 'next/dynamic';

const ClientPaystackButton = dynamic(() => import('@/components/app/ClientPaystackButton'), {
    ssr: false,
    loading: () => <button disabled className="w-full bg-slate-800 p-6 rounded-[2rem] text-slate-500 flex items-center justify-center gap-4 text-xl">Loading Secure Gateway...</button>
});

import { getMemberTransactions, getMemberFinancialSummary } from "@/app/actions/finance";
import { getAvailableFunds, submitOneTimeGift, setupRecurringGiving, getGivingStatementData } from "@/app/actions/giving";
import { Transaction, FinancialSummary } from "@/types/hub";
import { useSession } from "next-auth/react";

export default function GivePage() {
    const router = useRouter();
    const { data: session } = useSession();
    const memberEmail = session?.user?.email || "member@rhema.church";
    const [amount, setAmount] = useState("");
    const [selectedFundId, setSelectedFundId] = useState("");
    const [isRecurring, setIsRecurring] = useState(false);
    const [recurringInterval, setRecurringInterval] = useState<"WEEKLY" | "MONTHLY">("MONTHLY");

    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [dataLoading, setDataLoading] = useState(true);
    const [view, setView] = useState("GIVE"); // GIVE, HISTORY

    const [funds, setFunds] = useState<any[]>([]);
    const [history, setHistory] = useState<Transaction[]>([]);
    const [summary, setSummary] = useState<any>({ totalGiven: 0, lastGiftDate: null, givingLevel: "Bronze", givingStatus: "Joyful Giver" });

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setDataLoading(true);
        try {
            const [f, txs, sum] = await Promise.all([
                getAvailableFunds(),
                getMemberTransactions(),
                getMemberFinancialSummary()
            ]);
            setFunds(f);
            if (f.length > 0) setSelectedFundId(f[0].id);
            setHistory(txs as Transaction[]);
            setSummary(sum as FinancialSummary);
        } catch (error) {
            toast.error("Failed to load giving data");
        } finally {
            setDataLoading(false);
        }
    };

    // Nigerian Naira preset amounts (local scale)
    const presets = [500, 1000, 2000, 5000, 10000];

    const handleGiveSuccess = async (reference: any) => {
        setLoading(true);
        try {
            if (isRecurring) {
                await setupRecurringGiving({
                    amount: parseFloat(amount),
                    interval: recurringInterval,
                    day: recurringInterval === "WEEKLY" ? 0 : 1,
                    fundId: selectedFundId
                });
            } else {
                await submitOneTimeGift({
                    amount: parseFloat(amount),
                    fundId: selectedFundId,
                    paymentMethod: "PAYSTACK"
                });
            }
            setStep(3); // Success
            loadData(); // Refresh history
        } catch (error: any) {
            toast.error(error.message || "Giving registration failed on our end. Contact admin.");
        } finally {
            setLoading(false);
        }
    };

    const downloadStatement = async () => {
        setLoading(true);
        try {
            const { jsPDF } = await import("jspdf");
            const data = await getGivingStatementData(new Date().getFullYear());

            const doc = new jsPDF();
            const margin = 20;

            doc.setFontSize(22);
            doc.setFont("helvetica", "bold");
            doc.text(data.church.name, margin, 30);

            doc.setFontSize(10);
            doc.setFont("helvetica", "normal");
            doc.text(data.church.address || "", margin, 38);

            doc.line(margin, 45, 190, 45);

            doc.setFontSize(16);
            doc.setFont("helvetica", "bold");
            doc.text(`Official Giving Statement - ${data.year}`, margin, 60);

            doc.setFontSize(10);
            doc.text("Donor Information:", margin, 75);
            doc.setFont("helvetica", "normal");
            doc.text(data.member.name || "N/A", margin, 80);
            doc.text(data.member.email || "N/A", margin, 85);

            let y = 100;
            doc.setFillColor(240, 240, 240);
            doc.rect(margin, y, 170, 8, "F");
            doc.setFont("helvetica", "bold");
            doc.text("Date", margin + 5, y + 5);
            doc.text("Fund", margin + 40, y + 5);
            doc.text("Amount", margin + 140, y + 5);

            y += 12;
            doc.setFont("helvetica", "normal");
            data.transactions.forEach((tx: any) => {
                if (y > 250) {
                    doc.addPage();
                    y = 20;
                }
                doc.text(format(new Date(tx.date), "MM/dd/yyyy"), margin + 5, y);
                doc.text(tx.fund?.name || tx.type || "General", margin + 40, y);
                doc.text(`₦${tx.amount.toLocaleString()}`, margin + 140, y);
                y += 7;
            });

            y += 10;
            doc.line(margin, y, 190, y);
            y += 10;
            doc.setFontSize(14);
            doc.setFont("helvetica", "bold");
            doc.text(`Total Contributions: ₦${data.total.toLocaleString()}`, margin + 100, y);

            doc.save(`Giving_Statement_${data.year}.pdf`);
            toast.success("Statement downloaded successfully");
        } catch (error) {
            console.error("PDF Error:", error);
            toast.error("Failed to generate PDF statement");
        } finally {
            setLoading(false);
        }
    };

    const selectedFund = funds.find(f => f.id === selectedFundId);

    return (
        <div className="min-h-screen bg-[#020617] text-slate-200 w-full max-w-7xl mx-auto overflow-hidden relative">
            {/* Background elements */}
            <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-indigo-500/10 to-transparent pointer-events-none" />

            <div className="relative z-10 p-6 md:p-12">
                {/* Header */}
                <div className="flex items-center justify-between mb-12">
                    <div className="flex items-center gap-6">
                        <Link href="/app" className="p-3 bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-2xl text-slate-400 hover:text-white transition-all hover:scale-105 active:scale-95">
                            <ChevronLeft className="w-6 h-6" />
                        </Link>
                        <div>
                            <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
                                <Heart className="w-8 h-8 text-rose-500 fill-rose-500 animate-pulse" />
                                Generosity
                            </h1>
                            <p className="text-slate-500 text-sm font-medium">Empowering the vision together.</p>
                        </div>
                    </div>

                    <div className="flex bg-slate-900/80 backdrop-blur-xl p-1.5 rounded-2xl border border-slate-800">
                        {["GIVE", "HISTORY"].map((v) => (
                            <button
                                key={v}
                                onClick={() => setView(v)}
                                className={`px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${view === v ? "bg-primary text-primary-foreground shadow-xl shadow-indigo-500/20" : "text-slate-500 hover:text-slate-300"}`}
                            >
                                {v}
                            </button>
                        ))}
                    </div>
                </div>

                <AnimatePresence mode="wait">
                    {view === "GIVE" ? (
                        <motion.div
                            key="give-view"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12"
                        >
                            {/* Left Side: Amount & Options */}
                            <div className="space-y-10">
                                {step === 1 && (
                                    <div className="space-y-10">
                                        <div className="space-y-4">
                                            <label className="text-xs font-black uppercase tracking-[0.2em] text-primary">Select Amount</label>
                                            <div className="relative group">
                                                <div className="absolute inset-y-0 left-6 flex items-center pointer-events-none">
                                                    <span className="text-4xl font-black text-slate-700 group-focus-within:text-indigo-500 transition-colors">₦</span>
                                                </div>
                                                <input
                                                    type="number"
                                                    value={amount}
                                                    onChange={(e) => setAmount(e.target.value)}
                                                    className="w-full bg-slate-900/30 border-2 border-slate-800 focus:border-primary focus:ring-4 focus:ring-primary/10 rounded-[2.5rem] text-6xl font-black p-8 pl-16 outline-none transition-all placeholder:text-foreground text-white"
                                                    placeholder="0"
                                                />
                                            </div>

                                            <div className="flex flex-wrap gap-3">
                                                {presets.map(amt => (
                                                    <button
                                                        key={amt}
                                                        onClick={() => setAmount(amt.toString())}
                                                        className={`px-6 py-3 rounded-2xl font-black text-sm transition-all border-2 ${amount === amt.toString() ? "bg-primary border-primary text-primary-foreground shadow-lg shadow-indigo-500/30 scale-105" : "bg-slate-900/50 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-white"}`}
                                                    >
                                                        ₦{amt}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="space-y-4">
                                            <label className="text-xs font-black uppercase tracking-[0.2em] text-primary">Frequency</label>
                                            <div className="grid grid-cols-2 gap-4 p-2 bg-slate-900/50 rounded-3xl border border-slate-800">
                                                <button
                                                    onClick={() => setIsRecurring(false)}
                                                    className={`flex items-center justify-center gap-3 py-4 rounded-2xl transition-all ${!isRecurring ? "bg-slate-800 text-white shadow-lg" : "text-slate-500 hover:text-slate-300"}`}
                                                >
                                                    <Zap className="w-4 h-4" />
                                                    <span className="font-bold text-sm">One-time</span>
                                                </button>
                                                <button
                                                    onClick={() => setIsRecurring(true)}
                                                    className={`flex items-center justify-center gap-3 py-4 rounded-2xl transition-all ${isRecurring ? "bg-primary text-primary-foreground shadow-lg shadow-indigo-500/20" : "text-slate-500 hover:text-slate-300"}`}
                                                >
                                                    <Calendar className="w-4 h-4" />
                                                    <span className="font-bold text-sm">Recurring</span>
                                                </button>
                                            </div>

                                            {isRecurring && (
                                                <motion.div
                                                    initial={{ height: 0, opacity: 0 }}
                                                    animate={{ height: "auto", opacity: 1 }}
                                                    className="flex gap-3 justify-center"
                                                >
                                                    {["WEEKLY", "MONTHLY"].map(i => (
                                                        <button
                                                            key={i}
                                                            onClick={() => setRecurringInterval(i as any)}
                                                            className={`px-4 py-2 rounded-xl text-[10px] font-black tracking-widest transition-all ${recurringInterval === i ? "bg-primary/20 text-primary border border-primary/30" : "bg-slate-900 text-slate-500 border border-transparent"}`}
                                                        >
                                                            {i}
                                                        </button>
                                                    ))}
                                                </motion.div>
                                            )}
                                        </div>

                                        <button
                                            disabled={!amount || parseFloat(amount) <= 0}
                                            onClick={() => setStep(2)}
                                            className="w-full bg-gradient-to-r from-indigo-600 to-violet-600 p-6 rounded-[2rem] font-black text-white shadow-2xl shadow-indigo-900/40 disabled:opacity-30 transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-3 text-lg"
                                        >
                                            Continue to Funds
                                            <ArrowRight className="w-6 h-6" />
                                        </button>
                                    </div>
                                )}

                                {step === 2 && (
                                    <div className="space-y-10 animate-in slide-in-from-right-8 duration-500">
                                        <div className="space-y-4">
                                            <label className="text-xs font-black uppercase tracking-[0.2em] text-primary">Select Target Fund</label>
                                            <div className="grid grid-cols-1 gap-4">
                                                {funds.map((f) => (
                                                    <button
                                                        key={f.id}
                                                        onClick={() => setSelectedFundId(f.id)}
                                                        className={`p-6 rounded-3xl border-2 text-left transition-all relative overflow-hidden group ${selectedFundId === f.id ? "bg-primary/20 border-primary shadow-xl" : "bg-slate-900/50 border-slate-800 hover:border-slate-700"}`}
                                                    >
                                                        {selectedFundId === f.id && (
                                                            <div className="absolute top-0 right-0 p-4">
                                                                <CheckCircle className="w-6 h-6 text-primary" />
                                                            </div>
                                                        )}
                                                        <h4 className="font-black text-white text-lg mb-1">{f.name}</h4>
                                                        <p className="text-slate-500 text-xs leading-relaxed max-w-[80%]">{f.description || "Contribute to this essential mission."}</p>
                                                        {f.targetAmount > 0 && (
                                                            <div className="mt-4 space-y-2">
                                                                <div className="flex justify-between text-[10px] uppercase font-black tracking-widest text-slate-400">
                                                                    <span>Progress</span>
                                                                    <span>{Math.round((f.currentAmount / f.targetAmount) * 100)}%</span>
                                                                </div>
                                                                <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                                                                    <div
                                                                        className="h-full bg-primary rounded-full text-primary-foreground"
                                                                        style={{ width: `${Math.min(100, (f.currentAmount / f.targetAmount) * 100)}%` }}
                                                                    />
                                                                </div>
                                                            </div>
                                                        )}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="space-y-4">
                                            {loading ? <Loader2 className="w-6 h-6 animate-spin mx-auto text-primary" /> : (
                                                <ClientPaystackButton 
                                                    amount={parseFloat(amount) || 0}
                                                    email={memberEmail}
                                                    isRecurring={isRecurring}
                                                    recurringInterval={recurringInterval}
                                                    onSuccess={handleGiveSuccess}
                                                    onClose={() => toast.error("Transaction cancelled.")}
                                                />
                                            )}
                                            <button onClick={() => setStep(1)} className="w-full text-slate-500 text-sm font-bold hover:text-slate-300 transition-colors uppercase tracking-widest">Modified selection</button>
                                        </div>
                                    </div>
                                )}

                                {step === 3 && (
                                    <div className="text-center py-20 animate-in zoom-in-95 duration-500 bg-slate-900/30 rounded-[3rem] border border-slate-800 border-dashed">
                                        <div className="w-32 h-32 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-8 border-4 border-emerald-500/20 shadow-2xl shadow-emerald-500/20 text-white">
                                            <CheckCircle className="w-16 h-16 text-emerald-500" />
                                        </div>
                                        <h2 className="text-4xl font-black text-white mb-4">Heavenly Impact!</h2>
                                        <p className="text-slate-400 mb-10 text-lg leading-relaxed max-w-[300px] mx-auto">
                                            Thank you for your seed of <span className="text-white font-black">₦{amount}</span> {isRecurring ? "recurring" : ""}.
                                            You are building the future!
                                        </p>
                                        <button
                                            onClick={() => { setStep(1); setAmount(""); }}
                                            className="px-10 py-4 bg-white text-black rounded-2xl font-black hover:scale-105 active:scale-95 transition-all shadow-xl"
                                        >
                                            Complete
                                        </button>
                                    </div>
                                )}
                            </div>

                            {/* Right Side: Summary & Insights */}
                            <div className="lg:pl-12 lg:border-l border-slate-800 space-y-12">
                                <div className="bg-gradient-to-br from-indigo-600 to-violet-700 p-8 rounded-[2.5rem] shadow-2xl relative overflow-hidden group">
                                    <div className="absolute -right-4 -top-4 w-40 h-40 bg-white/10 rounded-full blur-3xl group-hover:scale-110 transition-transform duration-700" />
                                    <h3 className="text-white/70 text-xs font-black uppercase tracking-[0.2em] mb-2">Annual Kingdom Impact</h3>
                                    <div className="flex items-baseline gap-2 mb-6">
                                        <span className="text-5xl font-black text-white">₦{summary.totalGiven.toLocaleString()}</span>
                                    </div>
                                    <div className="pt-6 border-t border-white/10 flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                                            <Zap className="w-5 h-5 text-white" />
                                        </div>
                                        <div>
                                            <p className="text-white font-bold text-sm">{summary.givingStatus}</p>
                                            <p className="text-white/60 text-[10px] uppercase font-black tracking-widest">Status Level: {summary.givingLevel}</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-6">
                                    <label className="text-xs font-black uppercase tracking-[0.2em] text-slate-500">Security & Trust</label>
                                    <div className="space-y-4">
                                        {[
                                            { icon: <Lock className="w-5 h-5" />, title: "256-bit Encryption", desc: "Your data is secured with industry-standard bank security." },
                                            { icon: <ShieldCheck className="w-5 h-5" />, title: "Trusted Partners", desc: "Payments processed natively via Paystack for African reliability." }
                                        ].map((item, idx) => (
                                            <div key={idx} className="flex gap-4 p-4 rounded-2xl bg-slate-900/50 border border-slate-800 hover:bg-slate-900 transition-colors">
                                                <div className="p-3 bg-slate-800 rounded-xl text-primary">
                                                    {item.icon}
                                                </div>
                                                <div>
                                                    <h5 className="font-bold text-white text-sm">{item.title}</h5>
                                                    <p className="text-slate-500 text-xs">{item.desc}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="history-view"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="max-w-4xl mx-auto space-y-6"
                        >
                            <div className="flex justify-between items-center mb-4">
                                <h2 className="text-2xl font-black text-white">Gift History</h2>
                                <button
                                    onClick={downloadStatement}
                                    disabled={loading}
                                    className="text-primary text-xs font-bold hover:underline disabled:opacity-50"
                                >
                                    {loading ? "Generating..." : "Download Annual Statement (PDF)"}
                                </button>
                            </div>

                            {dataLoading ? (
                                <div className="space-y-4">
                                    {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-24 w-full rounded-3xl" />)}
                                </div>
                            ) : history.length === 0 ? (
                                <div className="py-20 text-center bg-slate-900/30 rounded-[3rem] border-2 border-slate-800 border-dashed">
                                    <Wallet className="w-16 h-16 mx-auto mb-4 text-slate-700" />
                                    <p className="text-slate-500 font-bold">No transactions found in this period.</p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {history.map(tx => (
                                        <div key={tx.id} className="group bg-slate-900/50 border border-slate-800 p-6 rounded-3xl flex items-center justify-between hover:bg-slate-900 hover:border-slate-700 transition-all">
                                            <div className="flex items-center gap-6">
                                                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110 ${tx.type === "TITHE" ? "bg-primary/10 text-primary" : "bg-emerald-500/10 text-emerald-400"}`}>
                                                    <Wallet className="w-7 h-7" />
                                                </div>
                                                <div>
                                                    <p className="font-black text-white text-lg capitalize">{tx.type.replace("_", " ").toLowerCase()}</p>
                                                    <p className="text-xs font-bold text-slate-500 tracking-wider">
                                                        {format(new Date(tx.date), "MMMM d, yyyy • h:mm a")}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-2xl font-black text-white">₦{tx.amount.toLocaleString()}</p>
                                                <p className="text-[10px] font-black uppercase tracking-widest text-emerald-500">Confirmed</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}

