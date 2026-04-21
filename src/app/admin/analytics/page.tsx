"use client";

import { useEffect, useState } from "react";
import { getAnalytics } from "@/app/actions/analytics";
// import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/skeleton-card";
import { ArrowUpRight, ArrowDownRight, Users, DollarSign, Calendar, TrendingUp } from "lucide-react";
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { toast } from "sonner";
// import { formatCurrency } from "@/lib/utils";

type TimeFrame = "week" | "month" | "quarter" | "year";

export default function AnalyticsPage() {
    const [timeframe, setTimeframe] = useState<TimeFrame>("month");
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        setLoading(true);
        getAnalytics(timeframe)
            .then(setData)
            .catch(() => toast.error("Failed to load analytics"))
            .finally(() => setLoading(false));
    }, [timeframe]);

    const formatMoney = (amount: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD', // Update later for Naira or local
            maximumFractionDigits: 0
        }).format(amount);
    };

    if (loading) return <div className="p-8 text-center">Loading Analytics...</div>;
    if (!data) return null;

    return (
        <div className="p-6 w-full space-y-8 animate-in fade-in">
            {/* HEADER & CONTROLS */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Analytics & Growth</h1>
                    <p className="text-muted-foreground">Detailed insights into church performance.</p>
                </div>

                <div className="bg-slate-900 border border-white/5 p-1 rounded-lg flex gap-1 shadow-sm">
                    {(['week', 'month', 'quarter', 'year'] as TimeFrame[]).map((t) => (
                        <button
                            key={t}
                            onClick={() => setTimeframe(t)}
                            className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all ${timeframe === t
                                ? "bg-white dark:bg-slate-700 shadow text-foreground"
                                : "text-muted-foreground hover:text-foreground"
                                }`}
                        >
                            {t.charAt(0).toUpperCase() + t.slice(1)}
                        </button>
                    ))}
                </div>
            </div>

            {/* 1. FINANCIAL KPI ROW */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <MetricCard
                    title="Total Income"
                    value={formatMoney(data.finance.income)}
                    icon={<DollarSign className="text-emerald-500" />}
                    trend={data.finance.incomeTrend ? `${data.finance.incomeTrend > 0 ? '+' : ''}${data.finance.incomeTrend.toFixed(1)}%` : undefined}
                    negative={data.finance.incomeTrend < 0}
                />
                <MetricCard
                    title="Available (Net)"
                    value={formatMoney(data.finance.netIncome)}
                    subtext="Available for use"
                    icon={<TrendingUp className="text-blue-500" />}
                />
                <MetricCard
                    title="Expected Income"
                    value={formatMoney(data.finance.projectedIncome)}
                    subtext="Projected based on trends"
                    icon={<Calendar className="text-purple-500" />}
                />
                <MetricCard
                    title="Total Expenses"
                    value={formatMoney(data.finance.expense)}
                    icon={<ArrowDownRight className="text-red-500" />}
                    negative
                />
            </div>

            {/* 2. ATTENDANCE & RETENTION */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-card border rounded-xl p-6 shadow-sm">
                    <h3 className="font-semibold text-lg mb-4 flex items-center justify-between">
                        Attendance Trends
                        <span className="text-sm font-normal text-muted-foreground">Avg: {data.attendance.average} / service</span>
                    </h3>
                    <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={data.attendance.chartData}>
                                <defs>
                                    <linearGradient id="colorAtt" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#8884d8" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#8884d8" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.3} />
                                <XAxis dataKey="date" />
                                <YAxis />
                                <Tooltip contentStyle={{ borderRadius: '8px' }} />
                                <Area type="monotone" dataKey="count" stroke="#8884d8" fillOpacity={1} fill="url(#colorAtt)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* VISITOR RETENTION */}
                <div className="bg-card border rounded-xl p-6 shadow-sm">
                    <h3 className="font-semibold text-lg mb-4">First vs Second Timers</h3>
                    <div className="space-y-6">
                        <div className="flex justify-between items-center p-4 bg-slate-50 dark:bg-slate-900 rounded-lg">
                            <div>
                                <div className="text-sm text-muted-foreground">First Timers</div>
                                <div className="text-2xl font-bold">{data.attendance.firstTimers}</div>
                            </div>
                            <Users className="text-blue-500 opacity-20 w-8 h-8" />
                        </div>
                        <div className="flex justify-between items-center p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg">
                            <div>
                                <div className="text-sm text-muted-foreground">Second Timers</div>
                                <div className="text-2xl font-bold text-emerald-700 dark:text-emerald-400">{data.attendance.secondTimers}</div>
                            </div>
                            <CheckIcon />
                        </div>

                        <div className="pt-4 border-t">
                            <div className="flex justify-between text-sm mb-1">
                                <span>Retention Rate</span>
                                <span className="font-bold">{data.attendance.conversionRate}%</span>
                            </div>
                            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-emerald-500 rounded-full text-white"
                                    style={{ width: `${Math.min(parseFloat(data.attendance.conversionRate), 100)}%` }}
                                />
                            </div>
                            <p className="text-xs text-muted-foreground mt-2">
                                Percentage of first timers who returned.
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* 3. FINANCE BREAKDOWN */}
            <div className="grid grid-cols-1 gap-6 pb-12">
                <div className="bg-card border rounded-xl p-6 shadow-sm">
                    <h3 className="font-semibold text-lg mb-4">Income Breakdown</h3>
                    <div className="h-[250px] w-full flex items-center justify-center">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={data.finance.breakdown} layout="vertical">
                                <CartesianGrid strokeDasharray="3 3" horizontal={false} opacity={0.3} />
                                <XAxis type="number" hide />
                                <YAxis dataKey="name" type="category" width={100} />
                                <Tooltip contentStyle={{ borderRadius: '8px', backgroundColor: '#0f172a', borderColor: 'rgba(255,255,255,0.1)', color: '#f1f5f9' }} />
                                <Bar dataKey="value" fill="#6366f1" radius={[0, 4, 4, 0]} barSize={30} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
}

function MetricCard({ title, value, icon, subtext, negative, trend }: any) {
    return (
        <div className="bg-card border p-6 rounded-xl shadow-sm">
            <div className="flex justify-between items-start mb-2">
                <span className="text-sm font-medium text-muted-foreground">{title}</span>
                <div className={`p-2 rounded-lg ${negative ? 'bg-red-50' : 'bg-slate-50'} dark:bg-slate-800`}>
                    {icon}
                </div>
            </div>
            <div className="text-2xl font-bold mb-1">{value}</div>
            <div className="flex items-center gap-2">
                {trend && (
                    <span className={`text-xs font-medium px-1.5 py-0.5 rounded ${negative ? 'text-red-600 bg-red-100' : 'text-emerald-600 bg-emerald-100'}`}>
                        {trend}
                    </span>
                )}
                {subtext && <span className="text-xs text-muted-foreground">{subtext}</span>}
            </div>
        </div>
    );
}

function CheckIcon() {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-500">
            <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
    )
}
