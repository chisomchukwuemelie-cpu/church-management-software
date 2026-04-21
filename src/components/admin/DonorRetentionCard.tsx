"use client";

import { useEffect, useState } from "react";
import { getDonorRetention } from "@/app/actions/finance";
import { Users, UserMinus, RefreshCw, Loader2 } from "lucide-react";

export default function DonorRetentionCard() {
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getDonorRetention().then(res => {
            setStats(res);
            setLoading(false);
        });
    }, []);

    if (loading) return <div className="h-full bg-slate-50 rounded-2xl animate-pulse" />;

    return (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm h-full">
            <div className="flex items-center gap-2 mb-6">
                <div className="p-2 bg-indigo-100 rounded-lg">
                    <RefreshCw className="w-5 h-5 text-primary" />
                </div>
                <div>
                    <h3 className="text-lg font-bold text-foreground">Donor Retention</h3>
                    <p className="text-xs text-slate-500">Year-over-Year Health</p>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                {/* Active Donors */}
                <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-xl">
                    <div className="flex items-center gap-2 mb-2">
                        <Users className="w-4 h-4 text-emerald-600" />
                        <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider">Active</span>
                    </div>
                    <p className="text-2xl font-black text-foreground">{stats.active}</p>
                    <p className="text-[10px] text-emerald-600 mt-1">Gave in last 90 days</p>
                </div>

                {/* Lapsed Donors */}
                <div className="p-4 bg-red-50 border border-red-100 rounded-xl">
                    <div className="flex items-center gap-2 mb-2">
                        <UserMinus className="w-4 h-4 text-red-600" />
                        <span className="text-xs font-bold text-red-700 uppercase tracking-wider">Churned</span>
                    </div>
                    <p className="text-2xl font-black text-foreground">{stats.lapsed}</p>
                    <p className="text-[10px] text-red-600 mt-1">Stopped giving this year</p>
                </div>
            </div>

            <div className="mt-6">
                <div className="flex justify-between items-end mb-2">
                    <span className="text-sm font-medium text-slate-600">Retention Rate</span>
                    <span className="text-2xl font-bold text-primary">{stats.retentionRate}%</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                    <div
                        className="bg-primary h-full rounded-full transition-all duration-1000 text-primary-foreground"
                        style={{ width: `${stats.retentionRate}%` }}
                    />
                </div>
                <p className="text-xs text-slate-400 mt-2 italic">
                    {stats.retentionRate < 50 ? "Priority: Re-engage lapsed donors." : "Healthy retention!"}
                </p>
            </div>
        </div>
    );
}
