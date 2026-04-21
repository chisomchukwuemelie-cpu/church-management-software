"use client";

import { TrendingUp, TrendingDown, CalendarDays } from "lucide-react";

interface AttendanceForecastProps {
    data: {
        nextSunday: number;
        trend: 'up' | 'down';
    };
}

export default function AttendanceForecast({ data }: AttendanceForecastProps) {
    return (
        <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-lg relative overflow-hidden group">
            {/* Background Decoration */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2 text-primary-foreground" />

            <div className="relative z-10">
                <div className="flex items-center gap-2 mb-2 text-indigo-300">
                    <CalendarDays className="h-4 w-4" />
                    <span className="text-xs font-bold uppercase tracking-wider">Next Sunday Projection</span>
                </div>

                <div className="flex items-end gap-3 my-4">
                    <span className="text-5xl font-black tracking-tighter">{data.nextSunday}</span>
                    <span className="text-lg font-medium text-slate-400 mb-2">attendees</span>
                </div>

                <div className={`flex items-center gap-2 text-sm font-medium py-1.5 px-3 rounded-lg w-fit ${data.trend === 'up' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
                    {data.trend === 'up' ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                    {data.trend === 'up' ? "Trending Upward" : "Slight Dip Expected"}
                </div>

                <p className="mt-4 text-xs text-slate-400">
                    *Prediction based on January service trends.
                </p>
            </div>
        </div>
    );
}
