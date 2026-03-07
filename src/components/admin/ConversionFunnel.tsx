"use client";

import { ArrowRight, TrendingUp } from "lucide-react";

interface FunnelStep {
    label: string;
    count: number;
    color: string;
    bg: string;
}

interface Props {
    visitors: number;
    secondTimers?: number;
    newMembers: number;
}

export function ConversionFunnel({ visitors, secondTimers, newMembers }: Props) {
    const steps: FunnelStep[] = [
        { label: "First Timers", count: visitors, color: "text-amber-400", bg: "bg-amber-500/10 border-amber-500/20" },
        { label: "Return Visits", count: secondTimers ?? Math.round(visitors * 0.45), color: "text-indigo-400", bg: "bg-indigo-500/10 border-indigo-500/20" },
        { label: "New Members", count: newMembers, color: "text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/20" },
    ];

    const conversionRate = visitors > 0 ? Math.round((newMembers / visitors) * 100) : 0;

    return (
        <div className="bg-card rounded-2xl border border-border p-6 shadow-sm">
            <div className="flex items-center justify-between mb-5">
                <div>
                    <h3 className="font-bold text-foreground flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-emerald-500" />
                        Visitor Funnel
                    </h3>
                    <p className="text-xs text-muted-foreground mt-0.5">First-timer to member pipeline</p>
                </div>
                <div className="text-right">
                    <p className="text-xl font-black text-emerald-400 tabular-nums">{conversionRate}%</p>
                    <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">Conversion</p>
                </div>
            </div>

            <div className="flex items-center gap-2">
                {steps.map((step, i) => (
                    <div key={step.label} className="flex items-center gap-2 flex-1">
                        <div className={`flex-1 p-4 rounded-2xl border ${step.bg} text-center transition-all hover:scale-[1.02]`}>
                            <p className={`text-2xl font-black tabular-nums ${step.color}`}>{step.count.toLocaleString()}</p>
                            <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest mt-1">{step.label}</p>
                            {/* Width bar */}
                            <div className="mt-2 h-1 bg-muted rounded-full overflow-hidden">
                                <div
                                    className="h-full rounded-full transition-all duration-1000"
                                    style={{
                                        width: `${visitors > 0 ? Math.round((step.count / visitors) * 100) : 0}%`,
                                        background: step.color.replace("text-", "").split("4")[0]
                                    }}
                                />
                            </div>
                        </div>
                        {i < steps.length - 1 && (
                            <ArrowRight className="w-4 h-4 text-muted-foreground/40 flex-shrink-0" />
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}
