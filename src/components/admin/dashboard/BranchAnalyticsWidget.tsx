"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Users, UserCheck, Heart, ArrowUpRight, Target, PieChart, Download } from "lucide-react";
import { PieChart as RePieChart, Pie, Cell, ResponsiveContainer, Tooltip as ReTooltip } from "recharts";
import { cn } from "@/lib/utils";
import Link from "next/link";

interface BranchAnalyticsWidgetProps {
    data: {
        stats: {
            members: number;
            visitors: number;
        };
        demographics: {
            maritalSplit: {
                single: number;
                married: number;
                other: number;
            };
        };
        weeklyStats: {
            date: string;
            adults: number;
            children: number;
            teens: number;
            total: number;
        }[];
        conversionRate: number;
    };
    loading?: boolean;
    onDownload?: () => void;
}

export default function BranchAnalyticsWidget({ data, loading, onDownload }: BranchAnalyticsWidgetProps) {
    if (loading) {
        return <div className="h-[400px] w-full bg-slate-100 dark:bg-slate-800 animate-pulse rounded-2xl" />;
    }

    const latestStats = data.weeklyStats?.[data.weeklyStats.length - 1] || { adults: 0, children: 0, teens: 0, total: 0 };
    const { adults, children, teens, total } = latestStats;

    const maritalData = [
        { name: 'Married', value: data.demographics?.maritalSplit?.married || 0, color: '#6366f1' },
        { name: 'Single', value: data.demographics?.maritalSplit?.single || 0, color: '#f59e0b' },
        { name: 'Other', value: data.demographics?.maritalSplit?.other || 0, color: '#94a3b8' },
    ].filter(d => d.value > 0);

    const totalMarital = maritalData.reduce((acc, curr) => acc + curr.value, 0);

    return (
        <Card className="h-full border-none shadow-xl bg-white dark:bg-slate-900 overflow-hidden group">
            <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                    <div className="space-y-1">
                        <CardTitle className="text-xl font-bold flex items-center gap-2">
                            <Target className="h-5 w-5 text-indigo-500" />
                            Branch Growth & Demographics
                        </CardTitle>
                        <CardDescription>
                            Real-time insights for Nike Lake Road
                        </CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                        {onDownload && (
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={onDownload}
                                className="h-8 w-8 text-slate-400 hover:text-indigo-600 transition-colors"
                                title="Download as CSV"
                            >
                                <Download className="h-4 w-4" />
                            </Button>
                        )}
                        <Badge variant="outline" className="bg-indigo-50 text-indigo-700 border-indigo-100 dark:bg-indigo-900/30 dark:text-indigo-300 dark:border-indigo-800">
                            Live Analytics
                        </Badge>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="space-y-6">
                {/* Segmented Attendance Section */}
                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-tight">Demographic Balance</h4>
                        <span className="text-[10px] text-slate-500 font-medium">Latest Service: {latestStats.date}</span>
                    </div>

                    <div className="space-y-3">
                        {/* Adults */}
                        <div className="space-y-1.5">
                            <div className="flex items-center justify-between text-xs font-medium">
                                <span className="text-slate-600 dark:text-slate-400">Adults (Men + Women)</span>
                                <span className="text-slate-900 dark:text-white font-bold">{adults}</span>
                            </div>
                            <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-indigo-500 transition-all duration-1000 ease-out"
                                    style={{ width: `${total > 0 ? (adults / total) * 100 : 0}%` }}
                                />
                            </div>
                        </div>

                        {/* Teens */}
                        <div className="space-y-1.5">
                            <div className="flex items-center justify-between text-xs font-medium">
                                <span className="text-slate-600 dark:text-slate-400">Teenagers</span>
                                <span className="text-slate-900 dark:text-white font-bold">{teens}</span>
                            </div>
                            <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-amber-500 transition-all duration-1000 ease-out"
                                    style={{ width: `${total > 0 ? (teens / total) * 100 : 0}%` }}
                                />
                            </div>
                        </div>

                        {/* Children */}
                        <div className="space-y-1.5">
                            <div className="flex items-center justify-between text-xs font-medium">
                                <span className="text-slate-600 dark:text-slate-400">Children</span>
                                <span className="text-slate-900 dark:text-white font-bold">{children}</span>
                            </div>
                            <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-emerald-500 transition-all duration-1000 ease-out"
                                    style={{ width: `${total > 0 ? (children / total) * 100 : 0}%` }}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="h-px bg-slate-100 dark:bg-slate-800" />

                {/* Marital Split + Visual */}
                <div className="flex items-center gap-6 py-2">
                    <div className="h-28 w-28 shrink-0">
                        <ResponsiveContainer width="100%" height="100%">
                            <RePieChart>
                                <Pie
                                    data={maritalData}
                                    innerRadius={30}
                                    outerRadius={50}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {maritalData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                                <ReTooltip
                                    contentStyle={{ borderRadius: '12px', border: 'none', fontSize: '10px' }}
                                />
                            </RePieChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="flex-1 space-y-2.5">
                        <div className="flex items-center justify-between text-xs">
                            <span className="text-slate-500 font-medium flex items-center gap-2">
                                <div className="h-2 w-2 rounded-full bg-indigo-500" />
                                Married
                            </span>
                            <span className="font-bold text-slate-900 dark:text-white">
                                {totalMarital > 0 ? Math.round((data.demographics.maritalSplit.married / totalMarital) * 100) : 0}%
                            </span>
                        </div>
                        <div className="flex items-center justify-between text-xs">
                            <span className="text-slate-500 font-medium flex items-center gap-2">
                                <div className="h-2 w-2 rounded-full bg-amber-500" />
                                Single
                            </span>
                            <span className="font-bold text-slate-900 dark:text-white">
                                {totalMarital > 0 ? Math.round((data.demographics.maritalSplit.single / totalMarital) * 100) : 0}%
                            </span>
                        </div>
                        <div className="pt-2">
                            <Link href="/admin/reports">
                                <Button variant="ghost" size="sm" className="w-full text-[10px] text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 font-black justify-between px-2 h-8">
                                    Full Strategy Report
                                    <ArrowUpRight className="h-3 w-3" />
                                </Button>
                            </Link>
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
