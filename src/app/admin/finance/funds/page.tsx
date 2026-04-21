"use client";

import { useState, useEffect } from "react";
import { Plus, Search, Filter, TrendingUp, DollarSign, Target, MoreVertical, Edit2, Trash2, PieChart } from "lucide-react";
import { toast } from "sonner";
import { getAvailableFunds, createFund } from "@/app/actions/giving";
import { Skeleton } from "@/components/ui/skeleton";

export default function AdminFundsPage() {
    const [loading, setLoading] = useState(true);
    const [funds, setFunds] = useState<any[]>([]);
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [formData, setFormData] = useState({ name: "", description: "", targetAmount: 0 });

    useEffect(() => {
        loadFunds();
    }, []);

    const loadFunds = async () => {
        setLoading(true);
        try {
            const data = await getAvailableFunds();
            setFunds(data);
        } catch (error) {
            toast.error("Failed to load funds");
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await createFund(formData);
            toast.success("Fund created successfully");
            setIsCreateOpen(false);
            setFormData({ name: "", description: "", targetAmount: 0 });
            loadFunds();
        } catch (error) {
            toast.error("Failed to create fund");
        }
    };

    return (
        <div className="p-8 space-y-8 animate-in fade-in duration-500">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">Project Funds</h1>
                    <p className="text-slate-500 mt-1">Manage earmarks and tracking for church projects.</p>
                </div>
                <button
                    onClick={() => setIsCreateOpen(true)}
                    className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-3 rounded-xl font-bold transition-all shadow-lg shadow-indigo-900/20 active:scale-95"
                >
                    <Plus className="w-5 h-5" />
                    Create New Fund
                </button>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard
                    title="Active Funds"
                    value={funds.length.toString()}
                    trend="+2 this month"
                    icon={<PieChart className="w-5 h-5 text-primary" />}
                />
                <StatCard
                    title="Total Earmarked"
                    value={`$${funds.reduce((acc, f) => acc + f.currentAmount, 0).toLocaleString()}`}
                    trend="84% of target"
                    icon={<DollarSign className="w-5 h-5 text-emerald-400" />}
                />
                <StatCard
                    title="Average Progress"
                    value={`${Math.round(funds.reduce((acc, f) => acc + (f.targetAmount ? (f.currentAmount / f.targetAmount) * 100 : 0), 0) / (funds.length || 1))}%`}
                    trend="+5% from last week"
                    icon={<Target className="w-5 h-5 text-amber-400" />}
                />
            </div>

            {/* Funds Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {loading ? (
                    [1, 2, 3, 4].map(i => <Skeleton key={i} className="h-64 rounded-3xl" />)
                ) : funds.length === 0 ? (
                    <div className="lg:col-span-2 py-20 text-center border-2 border-dashed border-slate-800 rounded-3xl bg-slate-900/20">
                        <TrendingUp className="w-12 h-12 mx-auto mb-4 text-slate-700" />
                        <h3 className="text-slate-400 font-bold text-lg">No funds established</h3>
                        <p className="text-slate-600 text-sm">Create your first project fund to start tracking earmarked giving.</p>
                    </div>
                ) : (
                    funds.map(fund => (
                        <div key={fund.id} className="bg-slate-900/50 border border-slate-800 rounded-[2rem] p-8 hover:border-slate-700 transition-all group relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-6 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button className="p-2 hover:bg-slate-800 rounded-lg text-slate-400"><MoreVertical className="w-5 h-5" /></button>
                            </div>

                            <div className="flex items-start justify-between mb-6">
                                <div>
                                    <h3 className="text-xl font-bold text-white mb-2">{fund.name}</h3>
                                    <p className="text-slate-500 text-sm line-clamp-2 max-w-[85%]">{fund.description || "No description provided."}</p>
                                </div>
                                <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${fund.isActive ? "bg-emerald-500/10 text-emerald-400" : "bg-slate-800 text-slate-500"}`}>
                                    {fund.isActive ? "Active" : "Archived"}
                                </div>
                            </div>

                            <div className="space-y-6">
                                <div className="flex justify-between items-end">
                                    <div>
                                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Current Balance</p>
                                        <p className="text-3xl font-black text-white">${fund.currentAmount.toLocaleString()}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Target</p>
                                        <p className="text-xl font-bold text-slate-400">${fund.targetAmount?.toLocaleString() || "∞"}</p>
                                    </div>
                                </div>

                                {fund.targetAmount > 0 && (
                                    <div className="space-y-3">
                                        <div className="flex justify-between text-xs font-bold">
                                            <span className="text-slate-500">Goal Completion</span>
                                            <span className="text-primary">{Math.round((fund.currentAmount / fund.targetAmount) * 100)}%</span>
                                        </div>
                                        <div className="h-3 bg-slate-800 rounded-full overflow-hidden p-0.5 border border-slate-700">
                                            <div
                                                className="h-full bg-gradient-to-r from-indigo-600 to-violet-500 rounded-full transition-all duration-1000"
                                                style={{ width: `${Math.min(100, (fund.currentAmount / fund.targetAmount) * 100)}%` }}
                                            />
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Create Modal Overlay */}
            {isCreateOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/80 backdrop-blur-sm animate-in fade-in duration-300">
                    <div className="bg-slate-900 border border-slate-800 w-full max-w-lg rounded-[2.5rem] p-10 shadow-2xl animate-in zoom-in-95">
                        <h2 className="text-2xl font-bold text-white mb-8">Establish New Fund</h2>
                        <form onSubmit={handleCreate} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-xs font-black uppercase tracking-widest text-slate-500">Fund Name</label>
                                <input
                                    className="w-full bg-slate-800 border-none rounded-2xl p-4 text-white focus:ring-2 focus:ring-primary outline-none"
                                    placeholder="e.g. Building Expansion Project"
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-black uppercase tracking-widest text-slate-500">Description</label>
                                <textarea
                                    className="w-full bg-slate-800 border-none rounded-2xl p-4 text-white focus:ring-2 focus:ring-primary outline-none h-32 resize-none"
                                    placeholder="Briefly describe what this fund is for..."
                                    value={formData.description}
                                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-black uppercase tracking-widest text-slate-500">Target Amount ($)</label>
                                <input
                                    type="number"
                                    className="w-full bg-slate-800 border-none rounded-2xl p-4 text-white focus:ring-2 focus:ring-primary outline-none"
                                    placeholder="Leave as 0 for no target"
                                    value={formData.targetAmount}
                                    onChange={e => setFormData({ ...formData, targetAmount: parseFloat(e.target.value) })}
                                />
                            </div>
                            <div className="flex gap-4 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setIsCreateOpen(false)}
                                    className="flex-1 py-4 rounded-2xl font-bold text-slate-400 hover:bg-slate-800 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 py-4 rounded-2xl font-bold text-primary-foreground bg-primary hover:bg-primary/90 shadow-xl shadow-indigo-900/20 transition-all"
                                >
                                    Create Fund
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

function StatCard({ title, value, trend, icon }: { title: string, value: string, trend: string, icon: React.ReactNode }) {
    return (
        <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-3xl">
            <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-slate-800 rounded-xl">
                    {icon}
                </div>
                <p className="text-xs font-black uppercase tracking-widest text-slate-500">{title}</p>
            </div>
            <p className="text-3xl font-black text-white mb-1">{value}</p>
            <p className="text-xs font-bold text-slate-600">{trend}</p>
        </div>
    );
}
