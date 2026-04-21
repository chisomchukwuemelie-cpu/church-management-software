"use client";

import { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { getRetentionStats } from "@/app/actions/reports";
import { Loader2, Filter } from "lucide-react";

export default function RetentionFunnel() {
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getRetentionStats().then(res => {
            setData(res);
            setLoading(false);
        });
    }, []);

    if (loading) return <div className="h-[300px] flex items-center justify-center"><Loader2 className="w-6 h-6 animate-spin text-slate-400" /></div>;
    if (!data) return null;

    const funnelData = [
        { name: "First Timers", value: data.visitors, color: "#94a3b8" }, // Slate 400
        { name: "Second Visit", value: data.retained, color: "#6366f1" }, // Indigo 500
        { name: "New Members", value: data.converted, color: "#10b981" }, // Emerald 500
    ];

    const conversionRate = data.visitors > 0 ? Math.round((data.converted / data.visitors) * 100) : 0;

    return (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm h-full">
            <div className="flex justify-between items-start mb-6">
                <div>
                    <h3 className="text-lg font-bold text-foreground">Retention Funnel</h3>
                    <p className="text-xs text-slate-500">{data.period}</p>
                </div>
                <div className="text-right">
                    <p className="text-xs text-slate-400 uppercase tracking-wider font-bold">Conversion Rate</p>
                    <p className="text-2xl font-black text-emerald-600">{conversionRate}%</p>
                </div>
            </div>

            <div className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={funnelData} layout="vertical" barSize={30}>
                        <XAxis type="number" hide />
                        <YAxis dataKey="name" type="category" width={100} tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                        <Tooltip
                            cursor={{ fill: 'transparent' }}
                            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                        />
                        <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                            {funnelData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>

            <div className="mt-4 p-3 bg-slate-50 rounded-xl text-xs text-slate-600 leading-relaxed border border-slate-100">
                <strong>Insight:</strong>
                {conversionRate < 10
                    ? " Low conversion. Consider improving your First Timer follow-up calls."
                    : " Strong conversion! Your follow-up team is doing great work."}
            </div>
        </div>
    );
}
