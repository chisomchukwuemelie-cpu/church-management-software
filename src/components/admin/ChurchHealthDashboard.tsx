"use client";

import { useEffect, useState } from "react";
import { getChurchHealthKPIs } from "@/app/actions/kpi";
import { Sparkles, TrendingUp, Users, Wallet, Activity, ArrowRight } from "lucide-react";

export default function ChurchHealthDashboard() {
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function load() {
            try {
                const res = await getChurchHealthKPIs();
                setData(res);
            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        }
        load();
    }, []);

    if (loading) return <div className="h-48 bg-slate-100 rounded-3xl animate-pulse" />;

    if (!data) return null;

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
            {/* AI Insight Card (Feature) */}
            <div className="xl:col-span-2 md:col-span-2 bg-gradient-to-br from-indigo-600 to-violet-700 rounded-3xl p-6 text-white shadow-xl shadow-indigo-500/20 relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-32 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 group-hover:bg-white/10 transition-colors" />

                <div className="relative z-10 h-full flex flex-col justify-between">
                    <div>
                        <div className="flex items-center gap-2 mb-4">
                            <div className="p-2 bg-white/10 backdrop-blur-md rounded-lg">
                                <Sparkles className="w-5 h-5 text-yellow-300" />
                            </div>
                            <span className="text-sm font-bold uppercase tracking-wider text-indigo-200">AI Health Insight</span>
                        </div>
                        <h3 className="text-2xl lg:text-3xl font-bold leading-tight mb-4">
                            &quot;{data.insight}&quot;
                        </h3>
                    </div>

                    <div className="flex items-center gap-4 bg-white/10 backdrop-blur-sm p-3 rounded-2xl w-fit">
                        <div className="flex -space-x-2">
                            {[1, 2, 3].map(i => (
                                <div key={i} className="w-8 h-8 rounded-full bg-slate-300 border-2 border-indigo-600 block" />
                            ))}
                        </div>
                        <div className="text-xs font-medium text-indigo-100">
                            <strong>{data.metrics.members.new} new families</strong> joined this month.
                        </div>
                    </div>
                </div>
            </div>

            {/* Health Score */}
            <div className="bg-white border border-slate-200 p-6 rounded-3xl flex flex-col justify-between shadow-sm relative overflow-hidden">
                <div className="absolute bottom-0 right-0 opacity-5 transform translate-x-4 translate-y-4">
                    <Activity className="w-40 h-40 text-emerald-600" />
                </div>

                <div className="relative z-10">
                    <p className="text-slate-500 text-sm font-bold uppercase tracking-wider mb-2">Overall Health Score</p>
                    <div className="flex items-end gap-2">
                        <span className="text-6xl font-extrabold text-slate-900 tracking-tighter">{data.score}</span>
                        <span className="text-xl font-bold text-slate-400 mb-2">/100</span>
                    </div>
                </div>

                <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden mt-4 relative z-10">
                    <div
                        className="h-full bg-gradient-to-r from-emerald-500 to-teal-400"
                        style={{ width: `${data.score}%` }}
                    />
                </div>
                <p className="text-xs text-slate-400 mt-2 font-medium relative z-10">Based on growth, giving, and attendance.</p>
            </div>

            {/* Quick Stats Column */}
            <div className="flex flex-col gap-4">
                <div className="flex-1 bg-white border border-slate-200 p-5 rounded-2xl shadow-sm flex items-center justify-between group hover:border-indigo-200 transition-colors cursor-pointer">
                    <div>
                        <p className="text-slate-400 text-xs font-bold uppercase">Weekly Attendance</p>
                        <p className="text-2xl font-bold text-slate-900">{data.metrics.attendance.last}</p>
                    </div>
                    <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Users className="w-5 h-5" />
                    </div>
                </div>

                <div className="flex-1 bg-white border border-slate-200 p-5 rounded-2xl shadow-sm flex items-center justify-between group hover:border-emerald-200 transition-colors cursor-pointer">
                    <div>
                        <p className="text-slate-400 text-xs font-bold uppercase">Monthly Giving</p>
                        <p className="text-2xl font-bold text-slate-900">${data.metrics.finance.monthly.toLocaleString()}</p>
                    </div>
                    <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Wallet className="w-5 h-5" />
                    </div>
                </div>
            </div>
        </div>
    );
}
