"use client";

import { useEffect, useState } from "react";
import { getAtRiskMembers, getCongregationHealth, MemberEngagementStatus } from "@/app/actions/analytics";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle, ArrowRight, UserMinus, Activity, HeartPulse } from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";

export function EngagementOverview() {
    const [health, setHealth] = useState<any>(null);
    const [atRisk, setAtRisk] = useState<MemberEngagementStatus[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadData() {
            try {
                const [healthData, riskData] = await Promise.all([
                    getCongregationHealth(),
                    getAtRiskMembers()
                ]);
                setHealth(healthData);
                if (Array.isArray(riskData)) {
                    setAtRisk(riskData.slice(0, 5));
                } else {
                    console.error("Risk data is not an array:", riskData);
                    setAtRisk([]);
                }
            } catch (error) {
                console.error("Failed to load engagement data", error);
            } finally {
                setLoading(false);
            }
        }
        loadData();
    }, []);

    if (loading) {
        return <Skeleton className="h-[400px] w-full rounded-xl" />;
    }

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Church Health Score */}
            <Link href="/admin/reports" className="lg:col-span-1 block transition-transform hover:scale-[1.01] active:scale-[0.99]">
                <Card className="h-full border-none shadow-sm bg-gradient-to-br from-indigo-500 to-purple-600 text-white cursor-pointer relative overflow-hidden group">
                    <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <HeartPulse className="h-5 w-5" />
                            Congregation Health
                        </CardTitle>
                        <CardDescription className="text-indigo-100">
                            Average engagement across {health?.totalEvaluated} members.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="flex flex-col items-center justify-center py-6 text-center">
                        <div className="relative h-32 w-32 flex items-center justify-center bg-white/10 rounded-full border-4 border-white/20">
                            <span className="text-5xl font-black">{health?.averageScore}</span>
                            <div className="absolute -bottom-2 bg-white text-indigo-600 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider shadow-md">
                                {health?.trend}
                            </div>
                        </div>
                        <div className="mt-8 space-y-1 w-full px-4 text-center">
                            <p className="text-sm font-medium text-white/90">
                                {health?.totalEvaluated} Members Evaluated
                            </p>
                            <div className="flex items-center justify-between text-[11px] text-indigo-100 uppercase tracking-tighter opacity-80">
                                <span>Identified Growth</span>
                                <span>{health?.coverage}% Coverage</span>
                            </div>
                            <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
                                <div
                                    className="bg-white h-full transition-all duration-1000"
                                    style={{ width: `${health?.coverage || 0}%` }}
                                />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </Link>

            {/* At Risk List */}
            <Card className="lg:col-span-2 shadow-sm border-slate-100 flex flex-col">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <div className="space-y-1">
                        <CardTitle className="text-xl font-bold flex items-center gap-2">
                            <AlertCircle className="h-5 w-5 text-amber-500" />
                            Engagement Watchlist
                        </CardTitle>
                        <CardDescription>
                            Members showing signs of declining activity.
                        </CardDescription>
                    </div>
                    <Link href="/admin/reports">
                        <Button variant="ghost" size="sm" className="text-indigo-600 font-semibold hover:text-indigo-700 hover:bg-indigo-50">
                            View All
                            <ArrowRight className="h-4 w-4 ml-1" />
                        </Button>
                    </Link>
                </CardHeader>
                <CardContent className="flex-1">
                    {atRisk.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-12 text-slate-400">
                            <Activity className="h-10 w-10 mb-2 opacity-20" />
                            <p className="text-sm font-medium text-slate-500">Your congregation health is excellent!</p>
                            <p className="text-xs">No members currently meet the at-risk criteria.</p>
                        </div>
                    ) : (
                        <div className="divide-y divide-slate-50">
                            {atRisk.map((member) => (
                                <Link key={member.memberId} href={`/admin/people/${member.memberId}`} className="block">
                                    <div className="py-4 flex items-center justify-between group transition-colors hover:bg-slate-50/50 -mx-2 px-2 rounded-lg cursor-pointer">
                                        <div className="flex items-center gap-4">
                                            <div className={cn(
                                                "h-10 w-10 rounded-full flex items-center justify-center font-bold text-white shadow-inner",
                                                member.status === "Inactive" ? "bg-slate-400" : "bg-amber-400"
                                            )}>
                                                {member.name.charAt(0)}
                                            </div>
                                            <div>
                                                <p className="font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors">
                                                    {member.name}
                                                </p>
                                                <div className="flex items-center gap-2 mt-0.5">
                                                    <Badge variant="secondary" className={cn(
                                                        "text-[10px] uppercase font-bold px-1.5 py-0 border-none",
                                                        member.status === "DroppingOff" && "bg-amber-100 text-amber-700",
                                                        member.status === "AtRisk" && "bg-blue-100 text-blue-700",
                                                        member.status === "Inactive" && "bg-slate-100 text-slate-700"
                                                    )}>
                                                        {member.status}
                                                    </Badge>
                                                    <span className="text-[11px] text-slate-500">
                                                        Score: {member.score} • Last seen {member.lastVisitDate ? new Date(member.lastVisitDate).toLocaleDateString() : 'Never'}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="text-slate-300 group-hover:text-indigo-500 transition-colors">
                                            <ArrowRight className="h-4 w-4" />
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
