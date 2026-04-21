
"use client";

import { Users, UserPlus, Fingerprint, Activity } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

interface MemberStatsProps {
    metrics: {
        total: number;
        newThisMonth: number;
        genderDistribution: { label: string; value: number }[];
        statusDistribution: { label: string; value: number }[];
    } | null;
    loading?: boolean;
}

export function MemberStats({ metrics, loading }: MemberStatsProps) {
    if (loading || !metrics) {
        return (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {[...Array(4)].map((_, i) => (
                    <Skeleton key={i} className="h-24 w-full rounded-xl" />
                ))}
            </div>
        );
    }

    // Default stats
    const maleCount = metrics.genderDistribution.find(g => g.label === "MALE")?.value || 0;
    const femaleCount = metrics.genderDistribution.find(g => g.label === "FEMALE")?.value || 0;

    // Calculate percentages
    const malePercent = metrics.total > 0 ? Math.round((maleCount / metrics.total) * 100) : 0;

    return (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <StatCard
                icon={Users}
                label="Total People"
                value={metrics.total.toString()}
                subtext="Active database"
            />
            <StatCard
                icon={UserPlus}
                label="New This Month"
                value={metrics.newThisMonth.toString()}
                color="text-emerald-600"
                bg="bg-emerald-50"
                subtext="Growth rate"
            />
            <StatCard
                icon={Fingerprint}
                label="Gender Split"
                value={`${malePercent}% / ${100 - malePercent}%`}
                color="text-blue-600"
                bg="bg-blue-50"
                subtext="Male / Female"
            />
            <StatCard
                icon={Activity}
                label="Visitors"
                value={(metrics.statusDistribution.find(s => s.label === "VISITOR")?.value || 0).toString()}
                color="text-purple-600"
                bg="bg-purple-50"
                subtext="Pending integration"
            />
        </div>
    );
}

function StatCard({ icon: Icon, label, value, color = "text-slate-600", bg = "bg-slate-50", subtext }: any) {
    return (
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className={`p-3 rounded-lg ${bg} ${color}`}>
                <Icon className="w-5 h-5" />
            </div>
            <div>
                <p className="text-sm font-medium text-slate-500">{label}</p>
                <p className="text-2xl font-bold text-foreground tracking-tight">{value}</p>
                {subtext && <p className="text-xs text-slate-400 mt-0.5">{subtext}</p>}
            </div>
        </div>
    );
}
