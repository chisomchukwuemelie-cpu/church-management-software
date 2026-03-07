"use client";

import { Trophy, Calendar, TrendingUp, Users } from "lucide-react";

interface MonthlySummaryProps {
    data: {
        totalAttendance: number;
        averageAttendance: number;
        adults: { total: number; average: number };
        teens: { total: number; average: number };
        children: { total: number; average: number };
        bestDay: { date: string; count: number };
        servicesCount: number;
        totalMembers: number;
        averageAbsent: number;
    };
}

export default function MonthlySummaryCard({ data }: MonthlySummaryProps) {
    return (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm h-full flex flex-col">
            <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-indigo-500" />
                Monthly Impact Summary
            </h3>

            <div className="space-y-6 flex-1">
                {/* Adults - Primary Segment */}
                <div className="p-4 bg-indigo-50/50 rounded-xl border border-indigo-100">
                    <p className="text-[10px] font-black text-indigo-500 uppercase tracking-widest mb-2">Adult Attendance</p>
                    <div className="flex justify-between items-end">
                        <div className="flex items-baseline gap-1">
                            <span className="text-3xl font-black text-slate-900">{data.adults?.total || 0}</span>
                            <span className="text-xs text-slate-500 font-bold uppercase">Total</span>
                        </div>
                        <div className="text-right">
                            <p className="text-xs text-slate-500 font-medium">Avg per service</p>
                            <p className="text-lg font-bold text-indigo-600">{data.adults?.average || 0}</p>
                        </div>
                    </div>
                </div>

                {/* Teens & Children - Secondary Segments */}
                <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                        <p className="text-[10px] font-bold text-amber-500 uppercase tracking-widest mb-1">Teenagers</p>
                        <div className="flex items-baseline gap-1">
                            <span className="text-xl font-bold text-slate-800">{data.teens?.total || 0}</span>
                            <span className="text-[10px] text-slate-500">Total</span>
                        </div>
                        <p className="text-[10px] text-slate-400 mt-1">Avg: {data.teens?.average || 0}</p>
                    </div>

                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                        <p className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest mb-1">Children</p>
                        <div className="flex items-baseline gap-1">
                            <span className="text-xl font-bold text-slate-800">{data.children?.total || 0}</span>
                            <span className="text-[10px] text-slate-500">Total</span>
                        </div>
                        <p className="text-[10px] text-slate-400 mt-1">Avg: {data.children?.average || 0}</p>
                    </div>
                </div>

                <div className="p-4 bg-gradient-to-r from-slate-50 to-white rounded-xl border border-slate-100 relative overflow-hidden">
                    <div className="relative z-10 flex justify-between items-center">
                        <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Total Impact (All Groups)</p>
                            <p className="text-2xl font-black text-slate-800">{data.totalAttendance}</p>
                        </div>
                        <div className="text-right">
                            <Trophy className="w-5 h-5 text-amber-400 ml-auto mb-1" />
                            <p className="text-[10px] text-slate-400">Best: {data.bestDay.count}</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="mt-4 pt-4 border-t border-slate-100 text-center">
                <p className="text-xs text-slate-400">
                    Calculated across <span className="font-bold text-slate-600">{data.servicesCount} services</span> this month.
                </p>
            </div>
        </div>
    );
}
