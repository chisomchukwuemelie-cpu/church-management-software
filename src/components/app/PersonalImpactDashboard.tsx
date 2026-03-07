"use client";

import { Activity, Heart, Users, Clock } from "lucide-react";
import { ImpactStat } from "@/types/hub";

const ICON_MAP = {
    CLOCK: Clock,
    HEART: Heart,
    USERS: Users,
    ACTIVITY: Activity,
};

const COLOR_MAP = {
    CLOCK: "text-amber-400 bg-amber-500/10 border-amber-500/20",
    HEART: "text-rose-400 bg-rose-500/10 border-rose-500/20",
    USERS: "text-indigo-400 bg-indigo-500/10 border-indigo-500/20",
    ACTIVITY: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
};

interface PersonalImpactDashboardProps {
    stats: ImpactStat[];
}

export function PersonalImpactDashboard({ stats }: PersonalImpactDashboardProps) {
    const defaultStats: ImpactStat[] = [
        { label: "Hours Served", value: 0, iconType: "CLOCK" },
        { label: "Prayers Shared", value: 0, iconType: "HEART" },
        { label: "Groups Joined", value: 0, iconType: "USERS" },
        { label: "Attendance", value: "0%", iconType: "ACTIVITY" },
    ];

    const displayStats = stats && stats.length > 0 ? stats : defaultStats;

    return (
        <div className="px-6 space-y-4">
            <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs font-black text-slate-500 uppercase tracking-[0.2em]">Your Impact</h3>
                {!stats?.length && <span className="text-[10px] font-bold text-indigo-400 animate-pulse">Start Serving 🚀</span>}
            </div>
            <div className="grid grid-cols-2 gap-4">
                {displayStats.map((stat, idx) => {
                    const Icon = ICON_MAP[stat.iconType] || Activity;
                    const colorClasses = COLOR_MAP[stat.iconType] || "text-slate-400 bg-slate-500/10 border-slate-500/20";

                    return (
                        <div key={idx} className="bg-slate-900/40 backdrop-blur-xl border border-white/5 rounded-3xl p-5 group hover:bg-slate-800/60 transition-all">
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 border ${colorClasses}`}>
                                <Icon className="w-5 h-5" />
                            </div>
                            <h4 className="text-2xl font-black text-white tracking-tighter">{stat.value}</h4>
                            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1">{stat.label}</p>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
