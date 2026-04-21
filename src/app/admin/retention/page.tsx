"use client";

import { useEffect, useState } from "react";
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import {
    Users,
    UserCheck,
    AlertTriangle,
    ArrowUpRight,
    TrendingUp,
    Calendar,
    Filter
} from "lucide-react";
import { analyzeVisitorJourney, getGrowthAnalytics, promoteVisitor, VisitorStatus } from "@/app/actions/analytics";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";
import DiscipleshipBoard from "@/components/admin/retention/DiscipleshipBoard";
import PendingFollowUps from "@/components/admin/retention/PendingFollowUps";

export default function RetentionDashboardPage() {
    const [visitors, setVisitors] = useState<VisitorStatus[]>([]);
    const [growthData, setGrowthData] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [timeframe, setTimeframe] = useState<"week" | "month" | "year">("month");

    const loadData = async () => {
        setLoading(true);
        const [vData, gData] = await Promise.all([
            analyzeVisitorJourney(),
            getGrowthAnalytics(timeframe)
        ]);
        setVisitors(vData);
        setGrowthData(gData);
        setLoading(false);
    };

    useEffect(() => {
        loadData();
    }, [timeframe]);

    const handlePromote = async (id: string, name: string) => {
        const res = await promoteVisitor(id);
        if (res.success) {
            toast.success(`${name} promoted to Member!`);
            loadData(); // Refresh list
        } else {
            toast.error("Failed to promote.");
        }
    };

    // Calculate quick stats
    const readyForMembership = visitors.filter(v => v.status === "ReadyForMembership").length;
    const atRisk = visitors.filter(v => v.status === "AtRisk").length;
    const freshFaces = visitors.filter(v => v.status === "Fresh").length;

    return (
        <div className="p-6 max-w-[1600px] mx-auto space-y-8 animate-in fade-in duration-500">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-foreground">Retention & Growth</h1>
                    <p className="text-slate-500">Analyze church growth trends and manage visitor follow-up.</p>
                </div>
                <div className="flex bg-white p-1 rounded-lg border border-slate-200">
                    <button onClick={() => setTimeframe("week")} className={`px-3 py-1 text-sm font-medium rounded-md transition-all ${timeframe === "week" ? "bg-indigo-50 text-primary shadow-sm" : "text-slate-500 hover:text-foreground"}`}>Weekly</button>
                    <button onClick={() => setTimeframe("month")} className={`px-3 py-1 text-sm font-medium rounded-md transition-all ${timeframe === "month" ? "bg-indigo-50 text-primary shadow-sm" : "text-slate-500 hover:text-foreground"}`}>Monthly</button>
                    <button onClick={() => setTimeframe("year")} className={`px-3 py-1 text-sm font-medium rounded-md transition-all ${timeframe === "year" ? "bg-indigo-50 text-primary shadow-sm" : "text-slate-500 hover:text-foreground"}`}>Yearly</button>
                </div>
            </div>

            {/* Pipeline Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-2xl border-l-4 border-emerald-500 shadow-sm">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">Ready for Membership</p>
                            <h3 className="text-3xl font-bold text-foreground mt-2">{readyForMembership}</h3>
                            <p className="text-xs text-emerald-600 font-medium mt-1">4+ Consecutive Visits</p>
                        </div>
                        <div className="p-3 bg-emerald-50 rounded-xl text-emerald-500"><UserCheck className="w-6 h-6" /></div>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-2xl border-l-4 border-amber-500 shadow-sm">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">At Risk Visitors</p>
                            <h3 className="text-3xl font-bold text-foreground mt-2">{atRisk}</h3>
                            <p className="text-xs text-amber-600 font-medium mt-1">Absent 3+ weeks</p>
                        </div>
                        <div className="p-3 bg-amber-50 rounded-xl text-amber-500"><AlertTriangle className="w-6 h-6" /></div>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-2xl border-l-4 border-primary shadow-sm">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">First Timers</p>
                            <h3 className="text-3xl font-bold text-foreground mt-2">{freshFaces}</h3>
                            <p className="text-xs text-primary font-medium mt-1">New this month</p>
                        </div>
                        <div className="p-3 bg-indigo-50 rounded-xl text-primary"><Users className="w-6 h-6" /></div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* 1. Growth Chart */}
                <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                    <h3 className="font-bold text-foreground mb-6 flex items-center gap-2">
                        <TrendingUp className="w-5 h-5 text-primary" />
                        Growth Trends ({timeframe})
                    </h3>
                    <div className="h-[350px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={growthData}>
                                <defs>
                                    <linearGradient id="colorVisits" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#818cf8" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#818cf8" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                <XAxis dataKey="period" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} dy={10} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                                <Tooltip
                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                />
                                <Legend />
                                <Area type="monotone" name="New Members" dataKey="newMembers" stroke="#4f46e5" strokeWidth={3} fillOpacity={1} fill="url(#colorVisits)" />
                                <Area type="monotone" name="Visitors" dataKey="visitors" stroke="#f59e0b" strokeWidth={3} fillOpacity={1} fill="none" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* 2. Actionable Items */}
                <div className="flex flex-col gap-6">
                    <PendingFollowUps />

                    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col flex-1">
                        <h3 className="font-bold text-foreground mb-4 flex items-center gap-2">
                            <UserCheck className="w-5 h-5 text-emerald-500" />
                            Ready for Membership
                        </h3>
                    <div className="flex-1 overflow-y-auto pr-2 space-y-3 max-h-[400px]">
                        {readyForMembership === 0 && (
                            <div className="text-center py-10 text-slate-400">
                                <p>No visitors ready for membership yet.</p>
                            </div>
                        )}
                        {visitors.filter(v => v.status === "ReadyForMembership").map(visitor => (
                            <div key={visitor.memberId} className="p-4 bg-emerald-50/50 border border-emerald-100 rounded-xl group hover:shadow-md transition-all">
                                <div className="flex justify-between items-start mb-2">
                                    <h4 className="font-bold text-foreground">{visitor.name}</h4>
                                    <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 text-[10px] font-bold uppercase rounded-full tracking-wide">Ready</span>
                                </div>
                                <p className="text-xs text-slate-500 mb-3">
                                    Visited {visitor.visitCount} times • Last seen {formatDistanceToNow(new Date(visitor.lastVisitDate))} ago
                                </p>
                                <button
                                    onClick={() => handlePromote(visitor.memberId, visitor.name)}
                                    className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow-lg shadow-emerald-500/20 active:scale-95 transition-all flex items-center justify-center gap-2"
                                >
                                    <UserCheck className="w-3 h-3" />
                                    Promote to Member
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
                </div>
            </div>

            {/* 3. Detailed Visitor Table */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                    <h3 className="font-bold text-foreground">Visitor Analysis</h3>
                    <button className="text-sm text-primary font-medium hover:underline">View Full Report</button>
                </div>
                <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-slate-500">
                        <tr>
                            <th className="px-6 py-4 font-medium">Name</th>
                            <th className="px-6 py-4 font-medium">Status</th>
                            <th className="px-6 py-4 font-medium">Visits</th>
                            <th className="px-6 py-4 font-medium">Last Visit</th>
                            <th className="px-6 py-4 font-medium">Joined</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {visitors.slice(0, 5).map(v => (
                            <tr key={v.memberId} className="hover:bg-slate-50">
                                <td className="px-6 py-4 font-semibold text-foreground">{v.name}</td>
                                <td className="px-6 py-4"><Badge status={v.status} /></td>
                                <td className="px-6 py-4">{v.visitCount}</td>
                                <td className="px-6 py-4 text-slate-500">{new Date(v.lastVisitDate).toLocaleDateString()}</td>
                                <td className="px-6 py-4 text-slate-500">{new Date(v.firstVisitDate).toLocaleDateString()}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* 4. Automated Discipleship Kanban Board */}
            <div className="space-y-4 pt-8">
                <div>
                    <h2 className="text-2xl font-bold text-foreground">Discipleship Pipeline</h2>
                    <p className="text-slate-500">Drag and drop members to manually promote them through their spiritual journey.</p>
                </div>
                <DiscipleshipBoard />
            </div>
        </div>
    );
}

function Badge({ status }: { status: string }) {
    const styles: Record<string, string> = {
        ReadyForMembership: "bg-emerald-100 text-emerald-700",
        AtRisk: "bg-red-100 text-red-700",
        DroppingOff: "bg-red-50 text-red-600",
        Fresh: "bg-blue-100 text-blue-700",
        Regular: "bg-indigo-100 text-primary",
        Returning: "bg-amber-100 text-amber-700"
    };
    return (
        <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wide ${styles[status] || "bg-slate-100 text-slate-600"}`}>
            {status.replace(/([A-Z])/g, ' $1').trim()}
        </span>
    );
}
