"use client";

import { Target, TrendingUp, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface FundHealthProps {
    funds: Array<{
        name: string;
        current: number;
        goal: number;
        color: string;
    }>;
}

export function FundHealthWidget({ funds }: FundHealthProps) {
    return (
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="text-xl font-bold text-foreground">Fund Objectives</h3>
                    <p className="text-sm text-slate-500">Real-time tracking of mission-critical goals.</p>
                </div>
                <Target className="w-6 h-6 text-primary" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {funds.map((fund) => {
                    const percentage = Math.min(Math.round((fund.current / fund.goal) * 100), 100);
                    const isAtRisk = percentage < 30;

                    return (
                        <div key={fund.name} className="space-y-4 group">
                            <div className="relative w-full aspect-square flex items-center justify-center p-4">
                                {/* SVG Circular Progress */}
                                <svg className="w-full h-full -rotate-90">
                                    <circle
                                        cx="50%"
                                        cy="50%"
                                        r="45%"
                                        className="stroke-slate-100 fill-none"
                                        strokeWidth="8"
                                    />
                                    <circle
                                        cx="50%"
                                        cy="50%"
                                        r="45%"
                                        className={cn(
                                            "fill-none transition-all duration-1000 ease-out",
                                            fund.color === "indigo" ? "stroke-indigo-500" :
                                                fund.color === "emerald" ? "stroke-emerald-500" : "stroke-rose-500"
                                        )}
                                        strokeWidth="8"
                                        strokeDasharray="283"
                                        strokeDashoffset={283 - (283 * percentage) / 100}
                                        strokeLinecap="round"
                                    />
                                </svg>
                                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                                    <span className="text-3xl font-black text-foreground">{percentage}%</span>
                                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Complete</span>
                                </div>
                            </div>

                            <div className="text-center">
                                <h4 className="font-bold text-foreground group-hover:text-indigo-600 transition-colors uppercase text-xs tracking-wider">{fund.name}</h4>
                                <div className="mt-2 flex items-center justify-center gap-2">
                                    <span className="text-lg font-black text-foreground">${fund.current.toLocaleString()}</span>
                                    <span className="text-[10px] text-slate-400 font-bold">/ ${fund.goal.toLocaleString()}</span>
                                </div>
                                {isAtRisk && (
                                    <div className="mt-2 flex items-center justify-center gap-1 text-rose-500 animate-pulse">
                                        <AlertCircle className="w-3 h-3" />
                                        <span className="text-[10px] font-black uppercase">Needs Attention</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
