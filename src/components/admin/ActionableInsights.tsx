"use client";

import Link from "next/link";
import { Lightbulb, TrendingUp, AlertCircle, CheckCircle2, AlertTriangle, Info } from "lucide-react";

interface Insight {
    type: 'success' | 'warning' | 'strategy' | 'info' | 'destructive';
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
                        {insight.type === 'success' && <div className="p-2 rounded-xl bg-emerald-500/10 text-white"><CheckCircle2 className="h-4 w-4 text-emerald-500" /></div>}
                        {insight.type === 'warning' && <div className="p-2 rounded-xl bg-amber-500/10 text-white"><AlertCircle className="h-4 w-4 text-amber-500" /></div>}
                        {insight.type === 'strategy' && <div className="p-2 rounded-xl bg-primary/10 text-primary-foreground"><TrendingUp className="h-4 w-4 text-primary" /></div>}
                        {insight.type === 'info' && <div className="p-2 rounded-xl bg-blue-500/10 text-white"><Info className="h-4 w-4 text-blue-500" /></div>}
                        {insight.type === 'destructive' && <div className="p-2 rounded-xl bg-red-500/10 text-white"><AlertTriangle className="h-4 w-4 text-red-500" /></div>}
                    </div>
                    <div>
                        <p className={`text-[11px] font-bold leading-relaxed uppercase italic ${insight.type === 'destructive' ? 'text-red-400' : 'text-slate-400'}`}>
                            {insight.text}
                        </p>
                    </div>
                </div>
            ))}

            <Link href="/admin/reports" className="block mt-4">
                <button className="w-full py-4 text-[10px] font-black uppercase tracking-widest text-primary bg-primary/5 hover:bg-primary/90/10 border border-primary/10 rounded-2xl transition-all active:scale-95">
                    Full Strategic Audit
                </button>
            </Link>
        </div>
    );
}
