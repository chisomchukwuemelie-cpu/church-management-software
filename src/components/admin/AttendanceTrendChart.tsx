"use client";

import { ComposedChart, Line, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

interface AttendanceTrendChartProps {
    data: {
        name: string;
        adults: number;
        children: number;
        teens: number;
        visitors: number
    }[];
}

export default function AttendanceTrendChart({ data, className }: AttendanceTrendChartProps & { className?: string }) {
    if (!data || data.length === 0) {
        return (
            <div className={`h-[300px] w-full bg-slate-50 rounded-xl flex items-center justify-center border border-dashed border-slate-300 ${className}`}>
                <p className="text-slate-400 text-sm">No trend data available yet.</p>
            </div>
        );
    }

    return (
        <div className={`h-[300px] w-full ${className}`}>

            <div className="h-[300px] w-full mt-4">
                <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                        <XAxis
                            dataKey="name"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: '#64748B', fontSize: 12 }}
                            dy={10}
                        />
                        <YAxis
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: '#64748B', fontSize: 12 }}
                        />
                        <Tooltip
                            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                            cursor={{ fill: 'transparent' }}
                        />
                        <Legend verticalAlign="top" align="right" wrapperStyle={{ paddingBottom: '20px' }} />

                        <Bar
                            dataKey="adults"
                            name="Adults"
                            stackId="a"
                            barSize={40}
                            fill="#4f46e5"
                            fillOpacity={0.8}
                        />
                        <Bar
                            dataKey="teens"
                            name="Teens"
                            stackId="a"
                            barSize={40}
                            fill="#f59e0b"
                            fillOpacity={0.8}
                        />
                        <Bar
                            dataKey="children"
                            name="Children"
                            stackId="a"
                            barSize={40}
                            fill="#10b981"
                            radius={[6, 6, 0, 0]}
                            fillOpacity={0.8}
                        />
                        <Line
                            type="monotone"
                            dataKey="visitors"
                            name="First Timers"
                            stroke="#6366f1"
                            strokeDasharray="5 5"
                            strokeWidth={2}
                            dot={{ fill: '#6366f1', r: 4, strokeWidth: 2, stroke: '#fff' }}
                            activeDot={{ r: 6 }}
                        />
                    </ComposedChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}
