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
    return (
        <div className="bg-gradient-to-br from-indigo-50 to-white border border-indigo-100 rounded-2xl p-6 shadow-sm h-full">
            <div className="flex items-center gap-2 mb-4">
                <div className="p-2 bg-indigo-100 text-indigo-600 rounded-lg">
                    <Lightbulb className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-bold text-slate-800">Growth Strategy</h3>
                <span className="ml-auto px-2 py-1 bg-indigo-100 text-indigo-700 text-[10px] font-bold uppercase tracking-wider rounded-md">
                    AI Powered
                </span>
            </div>

            <div className="space-y-3">
                {insights.map((insight, index) => (
                    <div key={index} className="flex gap-3 items-start p-3 bg-white rounded-xl border border-slate-100 shadow-sm transition-all hover:shadow-md">
                        <div className="mt-0.5">
                            {insight.type === 'success' && <CheckCircle2 className="h-5 w-5 text-emerald-500" />}
                            {insight.type === 'warning' && <AlertCircle className="h-5 w-5 text-amber-500" />}
                            {insight.type === 'strategy' && <TrendingUp className="h-5 w-5 text-blue-500" />}
                        </div>
                        <p className="text-sm text-slate-600 font-medium leading-relaxed">
                            {insight.text}
                        </p>
                    </div>
                ))}
            </div>

            <Link href="/admin/reports" className="block mt-6">
                <button className="w-full py-2.5 text-sm font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-xl transition-colors">
                    View Detailed Analysis
                </button>
            </Link>
        </div>
    );
}
