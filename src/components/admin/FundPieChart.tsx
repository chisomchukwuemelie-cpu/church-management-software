"use client";

import { useEffect, useState } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";
import { getFundBreakdown } from "@/app/actions/finance";
import { Loader2 } from "lucide-react";

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export default function FundPieChart() {
    const [data, setData] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getFundBreakdown("MONTHLY").then(res => {
            setData(res);
            setLoading(false);
        });
    }, []);

    if (loading) return <div className="h-[300px] flex items-center justify-center"><Loader2 className="w-6 h-6 animate-spin text-slate-400" /></div>;

    if (data.length === 0) return (
        <div className="h-[300px] flex items-center justify-center text-slate-400 text-sm italic">
            No income data for this month.
        </div>
    );

    return (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm h-full flex flex-col">
            <h3 className="text-lg font-bold text-foreground mb-2">Income Sources</h3>
            <p className="text-xs text-slate-500 mb-6">Breakdown by Fund Type (This Month)</p>

            <div className="flex-1 min-h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={data}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={5}
                            dataKey="value"
                        >
                            {data.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip
                            formatter={(value: any) => `$${Number(value || 0).toLocaleString()}`}
                            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                        />
                        <Legend verticalAlign="bottom" height={36} iconType="circle" />
                    </PieChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}
