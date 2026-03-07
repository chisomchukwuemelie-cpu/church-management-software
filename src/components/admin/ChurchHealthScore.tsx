"use client";

import { useEffect, useState } from "react";
import { TrendingUp, TrendingDown, Activity } from "lucide-react";

interface Props {
    score: number;
    trend?: "up" | "down" | "stable";
    insight?: string;
}

export function ChurchHealthScore({ score, trend = "stable", insight }: Props) {
    const [animatedScore, setAnimatedScore] = useState(0);

    useEffect(() => {
        const timer = setTimeout(() => {
            const step = score / 60;
            let current = 0;
            const interval = setInterval(() => {
                current = Math.min(current + step, score);
                setAnimatedScore(Math.round(current));
                if (current >= score) clearInterval(interval);
            }, 16);
            return () => clearInterval(interval);
        }, 300);
        return () => clearTimeout(timer);
    }, [score]);

    const getColor = (s: number) => {
        if (s >= 80) return { stroke: "#10b981", text: "text-emerald-400", label: "Excellent", bg: "bg-emerald-500/10" };
        if (s >= 60) return { stroke: "#6366f1", text: "text-indigo-400", label: "Good", bg: "bg-indigo-500/10" };
        if (s >= 40) return { stroke: "#f59e0b", text: "text-amber-400", label: "Fair", bg: "bg-amber-500/10" };
        return { stroke: "#ef4444", text: "text-rose-400", label: "Needs Attention", bg: "bg-rose-500/10" };
    };

    const colors = getColor(animatedScore);
    // SVG circle math
    const radius = 54;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (animatedScore / 100) * circumference;

    return (
        <div className="bg-card rounded-2xl border border-border p-6 shadow-sm flex flex-col gap-4">
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="font-bold text-foreground flex items-center gap-2">
                        <Activity className="w-4 h-4 text-indigo-500" />
                        Church Health
                    </h3>
                    <p className="text-xs text-muted-foreground mt-0.5">Overall ministry score</p>
                </div>
                <div className={`px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1 ${colors.bg} ${colors.text}`}>
                    {trend === "up" ? <TrendingUp className="w-3 h-3" /> : trend === "down" ? <TrendingDown className="w-3 h-3" /> : null}
                    {colors.label}
                </div>
            </div>

            <div className="flex items-center gap-6">
                {/* Circular gauge */}
                <div className="relative w-32 h-32 flex-shrink-0">
                    <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                        {/* Background track */}
                        <circle cx="60" cy="60" r={radius} fill="none" stroke="currentColor" className="text-muted/30" strokeWidth="12" />
                        {/* Progress */}
                        <circle
                            cx="60" cy="60" r={radius}
                            fill="none"
                            stroke={colors.stroke}
                            strokeWidth="12"
                            strokeDasharray={circumference}
                            strokeDashoffset={offset}
                            strokeLinecap="round"
                            style={{ transition: "stroke-dashoffset 0.05s ease-out", filter: `drop-shadow(0 0 6px ${colors.stroke}60)` }}
                        />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className={`text-3xl font-black tabular-nums ${colors.text}`}>{animatedScore}</span>
                        <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">/ 100</span>
                    </div>
                </div>

                {/* Score breakdown metrics */}
                <div className="flex-1 space-y-2.5">
                    {[
                        { label: "Attendance", value: Math.min(100, Math.round(score * 0.9)) },
                        { label: "Retention", value: Math.min(100, Math.round(score * 1.1)) },
                        { label: "Engagement", value: Math.min(100, Math.round(score * 0.85)) },
                    ].map(m => (
                        <div key={m.label}>
                            <div className="flex justify-between text-xs mb-1">
                                <span className="text-muted-foreground font-medium">{m.label}</span>
                                <span className={`font-bold tabular-nums ${colors.text}`}>{m.value}</span>
                            </div>
                            <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                                <div
                                    className="h-full rounded-full transition-all duration-1000"
                                    style={{ width: `${m.value}%`, background: colors.stroke }}
                                />
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {insight && (
                <p className="text-xs text-muted-foreground bg-muted/50 rounded-xl px-3 py-2 leading-relaxed border border-border/50 italic">
                    💡 {insight}
                </p>
            )}
        </div>
    );
}
