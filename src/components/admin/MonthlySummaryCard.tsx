"use client";

import { Trophy, Calendar, TrendingUp, Users } from "lucide-react";

interface MonthlySummaryProps {
    data: {
        totalAttendance: number;
        averageAttendance: number;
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
                January at a Glance
            </h3>

            <div className="grid grid-cols-2 gap-4 flex-1">
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Total Impact</p>
                    <div className="flex items-baseline gap-1">
                        <span className="text-2xl font-black text-slate-800">{data.totalAttendance}</span>
                        <span className="text-xs text-slate-500">attendees</span>
                    </div>
                </div>

                <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Avg per Service</p>
                    <div className="flex items-baseline gap-1">
                        <span className="text-2xl font-black text-indigo-600">{data.averageAttendance}</span>
                        <span className="text-xs text-slate-500">people</span>
                    </div>
                </div>

                <div className="col-span-2 p-4 bg-gradient-to-r from-amber-50 to-orange-50 rounded-xl border border-amber-100 relative overflow-hidden">
                    <div className="relative z-10">
                        <div className="flex items-center gap-2 mb-2">
                            <Trophy className="w-4 h-4 text-amber-500" />
                            <p className="text-xs font-bold text-amber-700 uppercase tracking-wider">Best Service</p>
                        </div>
                        <div className="flex justify-between items-end">
                            <div>
                                <p className="text-lg font-bold text-slate-800">{new Date(data.bestDay.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</p>
                                <p className="text-xs text-slate-500">Highest turnout of the month</p>
                            </div>
                            <span className="text-2xl font-black text-amber-600">{data.bestDay.count}</span>
                        </div>
                    </div>
                    <div className="absolute right-0 top-0 opacity-10 transform translate-x-2 -translate-y-2">
                        <Trophy className="w-24 h-24 text-amber-500" />
                    </div>
                </div>

                <div className="col-span-2 grid grid-cols-2 gap-4 pt-4 border-t border-slate-100">
                    <div>
                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Total Members</p>
                        <p className="text-xl font-bold text-slate-800">{data.totalMembers}</p>
                    </div>
                    <div>
                        <p className="text-xs font-semibold text-rose-400 uppercase tracking-wider mb-1">Avg. Absent (Weekly)</p>
                        <p className="text-xl font-bold text-rose-600">~{data.averageAbsent}</p>
                    </div>
                </div>
            </div>

            <div className="mt-4 pt-4 border-t border-slate-100 text-center">
                <p className="text-xs text-slate-400">
                    You held <span className="font-bold text-slate-600">{data.servicesCount} services</span> this month.
                </p>
            </div>
        </div>
    );
}
