"use client";

import { useEffect, useState } from "react";
import { getAdvancedFinancialAnalytics } from "@/app/actions/financial-intelligence";
import {
    Brain,
    ChevronLeft,
    Sparkles,
    Download,
    Share2,
    Activity,
    LineChart
} from "lucide-react";
import Link from "next/link";
import { PredictiveChart } from "@/components/admin/finance/PredictiveChart";
import { FundHealthWidget } from "@/components/admin/finance/FundHealthWidget";
import { DonorSegmentationList } from "@/components/admin/finance/DonorSegmentationList";
import { Skeleton } from "@/components/ui/skeleton";

function FinanceInsightsSkeleton() {
    return (
        <div className="p-8 max-w-[1600px] mx-auto space-y-10 animate-pulse">
            <div className="flex justify-between items-center">
                <div className="space-y-4">
                    <Skeleton className="h-10 w-96" />
                    <Skeleton className="h-4 w-64" />
                </div>
                <div className="flex gap-4">
                    <Skeleton className="h-12 w-40 rounded-2xl" />
                    <Skeleton className="h-12 w-40 rounded-2xl" />
                </div>
            </div>
            <div className="grid grid-cols-1 xl:grid-cols-5 gap-8">
                <Skeleton className="xl:col-span-3 h-[400px] rounded-[2.5rem]" />
                <div className="xl:col-span-2 space-y-8">
                    <Skeleton className="h-[250px] rounded-[2.5rem]" />
                    <Skeleton className="h-24 rounded-3xl" />
                </div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <Skeleton className="h-80 rounded-3xl" />
                <Skeleton className="h-80 rounded-3xl" />
            </div>
        </div>
    );
}

export default function SmartInsightsDashboard() {
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        const res = await getAdvancedFinancialAnalytics();
        setData(res);
        setLoading(false);
    };

    if (loading) return <FinanceInsightsSkeleton />;

    return (
        <div className="p-8 max-w-[1600px] mx-auto space-y-10 animate-in fade-in duration-1000">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                    <Link
                        href="/admin/finance"
                        className="w-12 h-12 flex items-center justify-center bg-white border border-slate-200 rounded-2xl hover:bg-slate-50 transition-colors shadow-sm"
                    >
                        <ChevronLeft className="w-6 h-6 text-slate-600" />
                    </Link>
                    <div>
                        <div className="flex items-center gap-2">
                            <h1 className="text-3xl font-black text-foreground tracking-tight">Smart Financial Intelligence</h1>
                            <div className="px-2 py-0.5 bg-primary text-primary-foreground text-[10px] font-black rounded-md uppercase tracking-widest shadow-lg shadow-indigo-500/20">V2 Powered</div>
                        </div>
                        <p className="text-slate-500 font-medium mt-1">Forecasting, segmentation, and goal tracking for strategic stewardship.</p>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <button className="flex items-center gap-2 px-6 py-3 bg-white border border-slate-200 rounded-2xl text-slate-600 font-black text-xs uppercase tracking-widest hover:bg-slate-50 transition-all shadow-sm">
                        <Download className="w-4 h-4" />
                        Export Insights
                    </button>
                    <button className="flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-primary/90 transition-all shadow-xl shadow-indigo-500/20">
                        <Share2 className="w-4 h-4" />
                        Report Builder
                    </button>
                </div>
            </div>

            {/* Top Grid: Predictions & Health */}
            <div className="grid grid-cols-1 xl:grid-cols-5 gap-8">
                {/* Main Chart */}
                <div className="xl:col-span-3">
                    {data && (
                        <PredictiveChart
                            data={data.monthlyTotals}
                            prediction={data.prediction}
                        />
                    )}
                </div>

                {/* Health Side Card */}
                <div className="xl:col-span-2 space-y-8">
                    <div className="bg-gradient-to-br from-indigo-600 to-purple-700 p-8 rounded-[2.5rem] text-white shadow-2xl relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-16 -mt-16 group-hover:scale-110 transition-transform" />
                        <Sparkles className="w-8 h-8 text-indigo-200 mb-6" />
                        <h3 className="text-2xl font-black tracking-tight leading-tight uppercase">
                            AI Stewardship <br /> Recommendations
                        </h3>
                        <p className="text-indigo-100/80 text-sm font-medium mt-4 leading-relaxed">
                            Based on current momentum, we recommend launching the Building Fund drive 15 days earlier to capture peak "Project" giving trends.
                        </p>
                        <button className="mt-8 px-6 py-3 bg-white text-primary rounded-xl font-black text-[10px] uppercase tracking-[0.2em] shadow-lg shadow-black/20 hover:scale-105 transition-all">
                            View Opportunity
                        </button>
                    </div>

                    <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex items-center justify-between group cursor-pointer hover:border-indigo-500/20 transition-all">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-emerald-500/10 rounded-2xl flex items-center justify-center border border-emerald-500/20 group-hover:scale-110 transition-transform text-white">
                                <Activity className="w-6 h-6 text-emerald-500" />
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Growth Velocity</p>
                                <h4 className="text-xl font-black text-foreground">+12% MoM</h4>
                            </div>
                        </div>
                        <LineChart className="w-6 h-6 text-slate-300" />
                    </div>
                </div>
            </div>

            {/* Bottom Grid: Fund Health & Donors */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {data?.funds && (
                    <FundHealthWidget funds={data.funds} />
                )}
                {data?.segments && (
                    <DonorSegmentationList segments={data.segments} />
                )}
            </div>

            {/* Footer Insights */}
            <div className="bg-slate-50 p-6 rounded-3xl border border-slate-200 flex items-center gap-4 text-slate-500">
                <Brain className="w-6 h-6 text-primary" />
                <p className="text-sm font-medium">
                    <span className="font-black text-foreground">Pro-Tip:</span> Your "Core Pillars" segments have increased by 8% this month. Consider a personalized thank-you campaign to further solidify growth.
                </p>
            </div>
        </div>
    );
}
