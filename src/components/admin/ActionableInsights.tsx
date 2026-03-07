"use client";

import Link from "next/link";
import { Lightbulb, TrendingUp, AlertCircle, CheckCircle2 } from "lucide-react";

interface Insight {
    type: 'success' | 'warning' | 'strategy';
    text: string;
}

interface ActionableInsightsProps {
    insights: Insight[];
}

export default function ActionableInsights({ insights }: ActionableInsightsProps) {
    if (!insights || insights.length === 0) return <div className="h-[300px] flex items-center justify-center text-slate-500 font-black uppercase italic tracking-widest text-[10px]">Strategic Layer Standby...</div>;

    return (
        <div className="space-y-4">
            {insights.map((insight, index) => (
                <div key={index} className="flex gap-4 items-start p-6 bg-white/5 border border-white/5 rounded-[2rem] hover:border-white/10 transition-all group">
                    <div className="mt-1">
                        {insight.type === 'success' && <div className="p-2 rounded-xl bg-emerald-500/10"><CheckCircle2 className="h-4 w-4 text-emerald-500" /></div>}
                        {insight.type === 'warning' && <div className="p-2 rounded-xl bg-amber-500/10"><AlertCircle className="h-4 w-4 text-amber-500" /></div>}
                        {insight.type === 'strategy' && <div className="p-2 rounded-xl bg-indigo-500/10"><TrendingUp className="h-4 w-4 text-indigo-500" /></div>}
                    </div>
                    <div>
                        <p className="text-[11px] text-slate-400 font-bold leading-relaxed uppercase italic">
                            {insight.text}
                        </p>
                    </div>
                </div>
            ))}

            <Link href="/admin/reports" className="block mt-4">
                <button className="w-full py-4 text-[10px] font-black uppercase tracking-widest text-indigo-400 bg-indigo-500/5 hover:bg-indigo-500/10 border border-indigo-500/10 rounded-2xl transition-all active:scale-95">
                    Full Strategic Audit
                </button>
            </Link>
        </div>
    );
}
