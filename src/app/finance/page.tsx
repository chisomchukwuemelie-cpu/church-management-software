import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import {
    CreditCard,
    TrendingUp,
    ArrowUpRight,
    Wallet,
    Banknote,
    PieChart,
    Plus,
    Search,
    Calendar as CalendarIcon
} from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";

export const dynamic = 'force-dynamic';

export default async function FinancePage() {
    // Fetch real stats
    const transactions = await prisma.transaction.findMany({
        take: 10,
        orderBy: { date: 'desc' },
        include: { member: true }
    });

    const totalGiving = await prisma.transaction.aggregate({
        _sum: { amount: true }
    });

    const tithesCount = await prisma.transaction.count({
        where: { type: "TITHE" }
    });

    return (
        <div className="p-8 space-y-8 bg-[#0f172a] min-h-screen text-slate-200">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-white tracking-tight">Finance & Giving</h1>
                    <p className="text-slate-400 mt-1">Track contributions, manage funds, and view financial health.</p>
                </div>
                <div className="flex gap-3">
                    <button className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg border border-slate-700 font-medium transition-colors flex items-center gap-2">
                        <PieChart className="h-4 w-4" />
                        <span>Reports</span>
                    </button>
                    <Link href="/finance/new" className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg shadow-lg shadow-emerald-500/25 font-semibold transition-all hover:scale-105 flex items-center gap-2">
                        <Plus className="h-4 w-4" />
                        <span>Record Giving</span>
                    </Link>
                </div>
            </div>

            {/* Financial Overview Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    { label: "Total Contributions", value: `$${totalGiving._sum.amount?.toLocaleString() || 0}`, icon: Wallet, color: "text-emerald-400", change: "+8% this month" },
                    { label: "Tithes Collected", value: tithesCount, icon: Banknote, color: "text-sky-400", change: "+12 vs last mo" },
                    { label: "Project Funds", value: "$12,400", icon: TrendingUp, color: "text-indigo-400", change: "45% of goal" },
                    { label: "Avg. Weekly Giving", value: "$4,250", icon: CreditCard, color: "text-purple-400", change: "Stable" },
                ].map((stat, i) => (
                    <div key={i} className="group relative p-6 bg-slate-900/50 border border-slate-800/50 rounded-2xl backdrop-blur-sm hover:bg-slate-800/50 transition-all duration-300">
                        <div className="flex justify-between items-start mb-4">
                            <div className={`p-3 rounded-xl bg-slate-950 border border-slate-800/50 ${stat.color}`}>
                                <stat.icon className="h-6 w-6" />
                            </div>
                            <span className="flex items-center text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded-full border border-emerald-500/20 uppercase tracking-wider">
                                {stat.change}
                            </span>
                        </div>
                        <div className="space-y-1">
                            <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest">{stat.label}</p>
                            <h3 className="text-3xl font-bold text-white tracking-tight">{stat.value}</h3>
                        </div>
                    </div>
                ))}
            </div>

            {/* Transactions Table & Distribution */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 bg-slate-900/50 border border-slate-800 rounded-2xl overflow-hidden backdrop-blur-sm">
                    <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-950/20">
                        <h2 className="text-lg font-bold text-white">Recent Transactions</h2>
                        <div className="flex gap-2">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                                <input
                                    type="text"
                                    placeholder="Search payments..."
                                    className="bg-slate-950 border border-slate-800 rounded-lg pl-10 pr-4 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                                />
                            </div>
                        </div>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-950/50 text-slate-400 font-medium uppercase text-[10px] tracking-widest">
                                <tr>
                                    <th className="px-6 py-4">Giver</th>
                                    <th className="px-6 py-4">Category</th>
                                    <th className="px-6 py-4">Date</th>
                                    <th className="px-6 py-4">Method</th>
                                    <th className="px-6 py-4 text-right">Amount</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800">
                                {transactions.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                                            No recent transactions found.
                                        </td>
                                    </tr>
                                ) : (
                                    transactions.map((t) => (
                                        <tr key={t.id} className="hover:bg-slate-800/30 transition-colors group">
                                            <td className="px-6 py-4">
                                                <div className="font-semibold text-white group-hover:text-emerald-400 transition-colors">
                                                    {t.member ? `${t.member.firstName} ${t.member.lastName}` : "Anonymous"}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <Badge variant="outline" className="border-slate-700 text-slate-400">
                                                    {t.type}
                                                </Badge>
                                            </td>
                                            <td className="px-6 py-4 text-slate-400">
                                                {format(new Date(t.date), "MMM d, yyyy")}
                                            </td>
                                            <td className="px-6 py-4 text-slate-500 italic">
                                                {t.paymentMethod}
                                            </td>
                                            <td className="px-6 py-4 text-right font-bold text-emerald-400">
                                                ${t.amount.toLocaleString()}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="bg-emerald-600/10 border border-emerald-500/20 rounded-2xl p-6 relative overflow-hidden group hover:bg-emerald-600/15 transition-all">
                        <div className="relative z-10 flex flex-col justify-between h-full">
                            <div>
                                <h3 className="text-xl font-bold text-white mb-2">Fund Allocation</h3>
                                <p className="text-emerald-200/70 text-sm mb-6">See how your collections are distributed across different church projects.</p>
                            </div>
                            <div className="space-y-4">
                                {[
                                    { label: "Missions", percent: 30, color: "bg-emerald-500" },
                                    { label: "Building Fund", percent: 50, color: "bg-sky-500" },
                                    { label: "Welfare", percent: 20, color: "bg-indigo-500" },
                                ].map((fund, i) => (
                                    <div key={i} className="space-y-1.5">
                                        <div className="flex justify-between text-xs font-bold text-slate-300">
                                            <span>{fund.label}</span>
                                            <span>{fund.percent}%</span>
                                        </div>
                                        <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                                            <div className={`h-full ${fund.color}`} style={{ width: `${fund.percent}%` }} />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 backdrop-blur-sm">
                        <h3 className="text-lg font-bold text-white mb-4">Quick Financial Action</h3>
                        <div className="grid grid-cols-2 gap-3">
                            <button className="flex flex-col items-center justify-center p-4 bg-slate-950 rounded-xl border border-slate-800 hover:border-emerald-500/50 hover:bg-slate-900 transition-all gap-2 group">
                                <Plus className="h-5 w-5 text-emerald-400 group-hover:scale-110 transition-transform" />
                                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Add Entry</span>
                            </button>
                            <button className="flex flex-col items-center justify-center p-4 bg-slate-950 rounded-xl border border-slate-800 hover:border-sky-500/50 hover:bg-slate-900 transition-all gap-2 group">
                                <CalendarIcon className="h-5 w-5 text-sky-400 group-hover:scale-110 transition-transform" />
                                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Statement</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
