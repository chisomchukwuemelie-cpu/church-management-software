"use client";

import { useEffect, useState } from "react";
import { AreaChart, Area, PieChart, Pie, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from "recharts";
import {
    DollarSign,
    ArrowUpRight,
    ArrowDownRight,
    TrendingUp,
    CreditCard,
    Plus,
    Filter,
    Calendar,
    Wallet,
    Download,
    FileText
} from "lucide-react";
import Link from "next/link";
import { getFinancialSummary, getFinanceTrends, createTransaction, FinancePeriod } from "@/app/actions/finance";
import { getTenantSettings } from "@/app/actions/core";
import { format } from "date-fns";
import { toast } from "sonner";
import { generateReceipt } from "@/lib/utils/receipt-generator";
import { getTransactionForReceipt } from "@/app/actions/financial-intelligence";
import { PremiumEmptyState } from "@/components/ui/PremiumEmptyState";

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#06b6d4'];

export default function FinancePage() {
    const [period, setPeriod] = useState<FinancePeriod>("MONTHLY");
    const [summary, setSummary] = useState<any>(null);
    const [trends, setTrends] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isEntryOpen, setIsEntryOpen] = useState(false);
    const [currency, setCurrency] = useState("USD");

    // Form State
    const [amount, setAmount] = useState("");
    const [type, setType] = useState("TITHE");
    const [category, setCategory] = useState("INCOME");
    const [desc, setDesc] = useState("");

    const [view, setView] = useState<'OVERVIEW' | 'LEDGER'>('OVERVIEW');
    const [searchTerm, setSearchTerm] = useState("");

    const loadData = async () => {
        setLoading(true);
        const [sum, tr, settings] = await Promise.all([
            getFinancialSummary(period),
            getFinanceTrends("1_YEAR"),
            getTenantSettings()
        ]);
        setSummary(sum);
        setTrends(tr);
        if ((settings as any)?.currency) setCurrency((settings as any).currency);
        setLoading(false);
    };

    useEffect(() => {
        loadData();
    }, [period]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const res = await createTransaction({
            amount: parseFloat(amount),
            type,
            category,
            description: desc
        });

        if (res.success) {
            toast.success("Transaction recorded");
            setIsEntryOpen(false);
            setAmount("");
            setDesc("");
            loadData();
        } else {
            toast.error("Failed to record transaction");
        }
    };

    // Remove blocking text Loading text - we will handle empty states gracefully below 

    const pieData = summary && summary.breakdown ? Object.entries(summary.breakdown).map(([name, value]) => ({ name, value: value as number })) : [];

    const filteredTransactions = summary?.recentTransactions.filter((t: any) =>
        t.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.type.toLowerCase().includes(searchTerm.toLowerCase())
    ) || [];

    const handleDownloadReceipt = async (transactionId: string) => {
        try {
            toast.loading("Preparing receipt...", { id: "receipt" });
            const data = await getTransactionForReceipt(transactionId);
            if (!data) throw new Error("Transaction not found");

            generateReceipt({
                id: data.id,
                amount: data.amount,
                type: data.type,
                date: data.date,
                description: data.description || "",
                member: data.member ? {
                    firstName: data.member.firstName,
                    lastName: data.member.lastName,
                    email: data.member.email || ""
                } : null,
                tenant: {
                    name: data.tenant?.name || "Church",
                    logo: data.tenant?.logo || null
                }
            });
            toast.success("Receipt downloaded", { id: "receipt" });
        } catch (error) {
            toast.error("Failed to generate receipt", { id: "receipt" });
        }
    };

    const handleExport = () => {
        if (!summary?.recentTransactions) return;

        const headers = ["Date", "Type", "Category", "Amount", "Description"];
        const rows = summary.recentTransactions.map((t: any) => [
            format(new Date(t.date), "yyyy-MM-dd"),
            t.type,
            t.category,
            t.amount,
            t.description || ""
        ]);

        const csvContent = "data:text/csv;charset=utf-8,"
            + [headers.join(","), ...rows.map((r: any[]) => r.join(","))].join("\n");

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `finance_report_${period.toLowerCase()}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="p-6 max-w-[1600px] mx-auto space-y-8 animate-in fade-in duration-500">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-foreground">Finance & Giving</h1>
                    <p className="text-slate-500">Track tithes, offerings, and operational expenses.</p>
                </div>
                <div className="flex flex-wrap gap-3">
                    <div className="flex bg-white dark:bg-slate-900 p-1 rounded-lg border border-slate-200 dark:border-white/5">
                        <button onClick={() => setView('OVERVIEW')} className={`px-4 py-2 text-sm font-bold rounded-md transition-all ${view === 'OVERVIEW' ? "bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-sm" : "text-slate-500 hover:text-foreground"}`}>Overview</button>
                        <button onClick={() => setView('LEDGER')} className={`px-4 py-2 text-sm font-bold rounded-md transition-all ${view === 'LEDGER' ? "bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-sm" : "text-slate-500 hover:text-foreground"}`}>Ledger / Reports</button>
                        <Link href="/admin/finance/overview" className="px-4 py-2 text-sm font-bold rounded-md text-primary hover:bg-slate-50 dark:hover:bg-slate-800 transition-all flex items-center gap-2 border-l border-slate-100 dark:border-white/5 ml-1">
                            <TrendingUp size={14} /> Smart Insights
                        </Link>
                        <Link href="/admin/finance/reports/sheet" className="px-4 py-2 text-sm font-bold rounded-md text-emerald-600 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all flex items-center gap-2 border-l border-slate-100 dark:border-white/5 ml-1">
                            <FileText size={14} /> Report Sheet
                        </Link>
                    </div>

                    <div className="flex bg-white dark:bg-slate-900 p-1 rounded-lg border border-slate-200 dark:border-white/5">
                        {(["WEEKLY", "MONTHLY", "QUARTERLY", "YEARLY"] as FinancePeriod[]).map((p) => (
                            <button
                                key={p}
                                onClick={() => setPeriod(p)}
                                className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${period === p ? "bg-slate-100 dark:bg-slate-800 text-foreground" : "text-slate-500 hover:text-foreground"}`}
                            >
                                {p}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {view === 'OVERVIEW' ? (
                <>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Key Metrics Cards (Same as before) */}
                        {/* Key Metrics Cards */}
                        {/* Key Metrics Cards */}
                        <div className={`bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-white/5 shadow-sm relative overflow-hidden group ${loading ? 'animate-pulse' : ''}`}>
                            <div className="absolute right-0 top-0 w-24 h-24 bg-emerald-50 dark:bg-emerald-500/10 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110" />
                            <p className="text-sm font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider relative z-10">Total Income</p>
                            <h3 className="text-4xl font-extrabold text-foreground mt-2 relative z-10 flex items-center gap-2">
                                {currency === "NGN" ? "₦" : "$"}{(summary?.totalIncome || 0).toLocaleString()}
                                {(summary?.incomeGrowth || 0) >= 0 ?
                                    <ArrowUpRight className="w-5 h-5 text-emerald-500" /> :
                                    <ArrowDownRight className="w-5 h-5 text-rose-500" />
                                }
                            </h3>
                            <p className={`text-xs font-bold mt-2 relative z-10 ${(summary?.incomeGrowth || 0) >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
                                {(summary?.incomeGrowth || 0) > 0 ? "+" : ""}{(summary?.incomeGrowth || 0).toFixed(1)}% vs last period
                            </p>
                        </div>

                        <div className={`bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-white/5 shadow-sm relative overflow-hidden group ${loading ? 'animate-pulse' : ''}`}>
                            <div className="absolute right-0 top-0 w-24 h-24 bg-rose-50 dark:bg-rose-500/10 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110" />
                            <p className="text-sm font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider relative z-10">Total Expenses</p>
                            <h3 className="text-4xl font-extrabold text-foreground mt-2 relative z-10 flex items-center gap-2">
                                {currency === "NGN" ? "₦" : "$"}{(summary?.totalExpense || 0).toLocaleString()}
                                {(summary?.expenseGrowth || 0) >= 0 ?
                                    <ArrowUpRight className="w-5 h-5 text-rose-500" /> :
                                    <ArrowDownRight className="w-5 h-5 text-emerald-500" />
                                }
                            </h3>
                            <p className={`text-xs font-bold mt-2 relative z-10 ${(summary?.expenseGrowth || 0) >= 0 ? "text-rose-600 dark:text-rose-400" : "text-emerald-600 dark:text-emerald-400"}`}>
                                {(summary?.expenseGrowth || 0) > 0 ? "+" : ""}{(summary?.expenseGrowth || 0).toFixed(1)}% vs last period
                            </p>
                        </div>

                        <div className={`bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-white/5 shadow-sm relative overflow-hidden group ${loading ? 'animate-pulse' : ''}`}>
                            <div className="absolute right-0 top-0 w-24 h-24 bg-indigo-50 dark:bg-primary/10 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110" />
                            <p className="text-sm font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider relative z-10">Net Cash Flow</p>
                            <h3 className={`text-4xl font-extrabold mt-2 relative z-10 flex items-center gap-2 ${(summary?.netCashFlow || 0) >= 0 ? 'text-primary' : 'text-rose-600 dark:text-rose-400'}`}>
                                {currency === "NGN" ? "₦" : "$"}{(summary?.netCashFlow || 0).toLocaleString()}
                                <Wallet className="w-5 h-5 opacity-50" />
                            </h3>
                            <p className="text-xs text-primary font-bold mt-2 relative z-10">Surplus / Deficit</p>
                        </div>
                    </div>

                    {(!loading && (summary?.totalIncome === 0 && summary?.totalExpense === 0)) ? (
                        <div className="mt-8">
                            <PremiumEmptyState
                                title="No Financial Activity"
                                description="Your financial overview is empty. Record your first income or expense to generate insights and cash flow trends."
                                icon={<TrendingUp className="w-10 h-10" />}
                                actionLabel="Record Transaction"
                                onAction={() => setIsEntryOpen(true)}
                            />
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                            {/* Charts */}
                            <div className="xl:col-span-2 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-white/5 shadow-sm">
                                <h3 className="font-bold text-foreground mb-6 flex items-center gap-2">
                                    <TrendingUp className="w-5 h-5 text-primary" />
                                    Cash Flow History (12 Months)
                                </h3>
                                <div className="h-[300px] w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <AreaChart data={trends}>
                                            <defs>
                                                <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                                                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                                </linearGradient>
                                                <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.2} />
                                                    <stop offset="95%" stopColor="#f43f5e" stopOpacity={0} />
                                                </linearGradient>
                                            </defs>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                            <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} dy={10} />
                                            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                                            <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                                            <Area type="monotone" dataKey="income" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorIncome)" name="Income" />
                                            <Area type="monotone" dataKey="expense" stroke="#f43f5e" strokeWidth={3} fillOpacity={1} fill="url(#colorExpense)" name="Expense" />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>

                            {/* Breakdown Chart */}
                            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-white/5 shadow-sm">
                                <h3 className="font-bold text-foreground mb-6">Breakdown by Type</h3>
                                <div className="h-[300px] relative">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                                                {pieData.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                ))}
                                            </Pie>
                                            <Tooltip />
                                        </PieChart>
                                    </ResponsiveContainer>
                                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                        <div className="text-center">
                                            <span className="text-xs text-slate-400 font-bold uppercase">Total</span>
                                            <p className="text-lg font-bold text-foreground">{currency === "NGN" ? "₦" : "$"}{(summary?.totalIncome || 0).toLocaleString()}</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="space-y-2 mt-2">
                                    {pieData.slice(0, 4).map((entry, i) => (
                                        <div key={entry.name} className="flex justify-between items-center text-sm">
                                            <div className="flex items-center gap-2">
                                                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                                                <span className="text-slate-600 capitalize">{entry.name.replace('_', ' ').toLowerCase()}</span>
                                            </div>
                                            <span className="font-bold text-foreground">{currency === "NGN" ? "₦" : "$"}{entry.value.toLocaleString()}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    <button
                        onClick={() => setIsEntryOpen(!isEntryOpen)}
                        className="fixed bottom-8 right-8 px-6 py-4 bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-full shadow-2xl shadow-primary/40 active:scale-95 transition-all flex items-center gap-2 z-50"
                    >
                        <Plus className="w-5 h-5" /> Record Transaction
                    </button>

                    {isEntryOpen && (
                        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setIsEntryOpen(false)}>
                            <div className="bg-white dark:bg-slate-950 rounded-3xl p-8 max-w-2xl w-full shadow-2xl animate-in zoom-in-95 duration-200 border border-slate-200 dark:border-slate-800" onClick={e => e.stopPropagation()}>
                                <h3 className="font-bold text-2xl text-foreground  mb-6 flex items-center gap-2">
                                    <Wallet className="w-6 h-6 text-emerald-500" /> New Transaction
                                </h3>
                                <form onSubmit={handleSubmit} className="space-y-6">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <label className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase">Category</label>
                                            <select
                                                value={category} onChange={(e) => setCategory(e.target.value)}
                                                className="w-full p-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-lg font-medium text-foreground  outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
                                            >
                                                <option value="INCOME">Income (In)</option>
                                                <option value="EXPENSE">Expense (Out)</option>
                                            </select>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase">Type</label>
                                            <select
                                                value={type} onChange={(e) => setType(e.target.value)}
                                                className="w-full p-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-lg font-medium text-foreground  outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
                                            >
                                                {category === "INCOME" ? (
                                                    <>
                                                        <option value="TITHE">Tithe</option>
                                                        <option value="OFFERING">Offering</option>
                                                        <option value="SEED_FAITH">Seed Faith</option>
                                                        <option value="PROJECT">Project</option>
                                                        <option value="THANKSGIVING">Thanksgiving</option>
                                                    </>
                                                ) : (
                                                    <>
                                                        <option value="SALARY">Salary</option>
                                                        <option value="UTILITY">Utility</option>
                                                        <option value="MAINTENANCE">Maintenance</option>
                                                        <option value="WELFARE">Welfare</option>
                                                        <option value="OTHER">Other</option>
                                                    </>
                                                )}
                                            </select>
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase">Amount</label>
                                        <div className="relative">
                                            <span className="absolute left-4 top-4 text-slate-400 text-lg">{currency === "NGN" ? "₦" : "$"}</span>
                                            <input
                                                type="number" step="0.01" required
                                                value={amount} onChange={(e) => setAmount(e.target.value)}
                                                className="w-full pl-8 pr-4 py-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-2xl font-bold text-foreground  outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all placeholder:text-slate-300 dark:placeholder:text-slate-600"
                                                placeholder="0.00"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase">Description (Optional)</label>
                                        <input
                                            value={desc} onChange={(e) => setDesc(e.target.value)}
                                            className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-base text-foreground  outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all placeholder:text-slate-300 dark:placeholder:text-slate-600"
                                            placeholder="e.g. Sunday Service Collection"
                                        />
                                    </div>

                                    <div className="pt-4 flex gap-3">
                                        <button type="button" onClick={() => setIsEntryOpen(false)} className="flex-1 py-4 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl font-bold transition-colors">Cancel</button>
                                        <button type="submit" className="flex-1 py-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-lg shadow-emerald-500/20 transition-colors">Save Transaction</button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    )}
                </>
            ) : (
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-white/5 shadow-sm overflow-hidden animate-in slide-in-from-right-4">
                    <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                            <h3 className="font-bold text-foreground text-lg">General Ledger</h3>
                            <p className="text-slate-500 text-sm">Detailed record of all transactions.</p>
                        </div>
                        <div className="flex gap-2">
                            <div className="relative">
                                <Filter className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                                <input
                                    type="text"
                                    placeholder="Filter transactions..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-primary w-64"
                                />
                            </div>
                            <button onClick={handleExport} className="px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold rounded-lg text-sm flex items-center gap-2 transition-colors">
                                <ArrowUpRight className="w-4 h-4 rotate-45" /> Export CSV
                            </button>
                        </div>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-white/5 text-slate-500 dark:text-slate-400 uppercase tracking-wider text-xs">
                                <tr>
                                    <th className="px-6 py-4 font-bold">Date</th>
                                    <th className="px-6 py-4 font-bold">Type</th>
                                    <th className="px-6 py-4 font-bold">Category</th>
                                    <th className="px-6 py-4 font-bold">Description</th>
                                    <th className="px-6 py-4 font-bold text-right">Amount</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                                {filteredTransactions.length > 0 ? filteredTransactions.map((t: any) => (
                                    <tr key={t.id} className="hover:bg-slate-50/50 dark:hover:bg-white/5 transition-colors">
                                        <td className="px-6 py-4 text-slate-600 font-medium">{format(new Date(t.date), "MMM d, yyyy")}</td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-1 rounded text-xs font-bold ${t.category === 'INCOME' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                                                {t.type.replace('_', ' ')}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-slate-500 font-medium">{t.category}</td>
                                        <td className="px-6 py-4 text-slate-600">{t.description || "-"}</td>
                                        <td className={`px-6 py-4 text-right font-bold ${t.category === 'INCOME' ? 'text-emerald-600' : 'text-rose-600'}`}>
                                            <div className="flex items-center justify-end gap-3">
                                                <span>{t.category === 'INCOME' ? "+" : "-"}{currency === "NGN" ? "₦" : "$"}{t.amount.toLocaleString()}</span>
                                                {t.category === 'INCOME' && t.status === 'COMPLETED' && (
                                                    <button
                                                        onClick={() => handleDownloadReceipt(t.id)}
                                                        className="p-2 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-primary/80 transition-colors"
                                                        title="Download Receipt"
                                                    >
                                                        <FileText size={16} />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-12">
                                            <PremiumEmptyState
                                                title="No financial records found"
                                                description="You haven't recorded any income or expenses matching this filter for the selected period."
                                                icon={<Wallet className="w-10 h-10" />}
                                                actionLabel="Record Transaction"
                                                onAction={() => setIsEntryOpen(true)}
                                            />
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}
