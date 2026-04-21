"use client";

import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";
import { TrendingUp, Info } from "lucide-react";
import { cn } from "@/lib/utils";

interface PredictiveChartProps {
    data: any[];
    prediction: {
        nextMonth: number;
        confidence: string;
        trend: string;
    };
}

export function PredictiveChart({ data, prediction }: PredictiveChartProps) {
    // Append prediction to the end of data for the chart
    const chartData = [
        ...data,
        { month: "Predicted", amount: prediction.nextMonth, isPrediction: true }
    ];

    return (
        <div className="bg-[#0f172a] p-8 rounded-[2.5rem] border border-white/5 shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-[100px] pointer-events-none text-primary-foreground" />

            <div className="flex items-center justify-between mb-8 relative z-10">
                <div>
                    <h3 className="text-xl font-bold text-white flex items-center gap-2">
                        <TrendingUp className="w-5 h-5 text-primary" />
                        Revenue Intelligence
                    </h3>
                    <p className="text-slate-400 text-sm mt-1">Predictive analysis based on 6-month growth patterns.</p>
                </div>
                <div className="bg-primary/10 border border-primary/20 px-4 py-2 rounded-2xl flex items-center gap-3 text-primary-foreground">
                    <div className="text-right">
                        <p className="text-[10px] font-black text-indigo-300 uppercase tracking-widest">Next Month Projection</p>
                        <p className="text-xl font-black text-white">${prediction.nextMonth.toLocaleString()}</p>
                    </div>
                </div>
            </div>

            <div className="h-[350px] w-full relative z-10">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                        <defs>
                            <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#818cf8" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#818cf8" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                        <XAxis
                            dataKey="month"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: '#64748b', fontSize: 10, fontWeight: 'bold' }}
                            dy={10}
                        />
                        <YAxis
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: '#64748b', fontSize: 10, fontWeight: 'bold' }}
                            tickFormatter={(v) => `$${v / 1000}k`}
                        />
                        <Tooltip
                            contentStyle={{
                                backgroundColor: '#1e293b',
                                border: '1px solid rgba(255,255,255,0.1)',
                                borderRadius: '16px',
                                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
                            }}
                            itemStyle={{ color: '#fff', fontWeight: 'bold' }}
                        />
                        <Area
                            type="monotone"
                            dataKey="amount"
                            stroke="#818cf8"
                            strokeWidth={4}
                            fillOpacity={1}
                            fill="url(#colorAmount)"
                            name="Revenue"
                            animationDuration={2000}
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>

            <div className="mt-8 flex items-center justify-between border-t border-white/5 pt-6 relative z-10">
                <div className="flex items-center gap-6">
                    <div>
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Confidence Score</p>
                        <p className={cn(
                            "text-sm font-black uppercase tracking-wider mt-0.5",
                            prediction.confidence === "High" ? "text-emerald-400" : "text-amber-400"
                        )}>{prediction.confidence}</p>
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Trend Momentum</p>
                        <p className="text-sm font-black text-white uppercase tracking-wider mt-0.5">{prediction.trend}</p>
                    </div>
                </div>
                <div className="flex items-center gap-2 text-slate-500">
                    <Info className="w-4 h-4" />
                    <span className="text-[10px] font-bold italic underline decoration-dotted">Learn about our modeling</span>
                </div>
            </div>
        </div>
    );
}
