"use client";

import { useMemo, useState, useEffect } from "react";
import { Area, AreaChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ChartCard } from "@/components/ChartCard";
import { StatsCard } from "@/components/StatsCard";
import { Users, UserPlus, HeartHandshake, Calendar, Filter } from "lucide-react";
import { format } from "date-fns";
import { VisitorStatus } from "@/app/actions/analytics";

import { ChurchKPIs, getChurchKPIs, KPITimeframe } from "@/app/actions/kpi";
import { HandCoins, Leaf, Megaphone, Activity, Award, Heart, Signal, Lightbulb } from "lucide-react";
import DepartmentReportsTab from "./DepartmentReportsTab";
import MeetingReportsTab from "./MeetingReportsTab";
import FollowUpsTab from "./FollowUpsTab";

interface ReportsDashboardProps {
    growthData: any[]; // ReturnType<typeof getGrowthAnalytics>
    visitorData: VisitorStatus[];
    kpiData?: ChurchKPIs; // Initial data
}

// Keeping existing constants
const COLORS = {
    primary: "#6366f1", // Indigo 500
    secondary: "#ec4899", // Pink 500
    accent: "#8b5cf6", // Violet 500
    success: "#10b981", // Emerald 500
    warning: "#f59e0b", // Amber 500
    danger: "#ef4444", // Red 500
    slate: "#64748b", // Slate 500
    background: "#f8fafc",
    card: "#ffffff",
    text: "#0f172a",
    border: "#e2e8f0"
};

const STATUS_COLORS: Record<string, string> = {
    "Fresh": "#3b82f6", // Blue
    "Returning": "#6366f1", // Indigo
    "Regular": "#10b981", // Green
    "AtRisk": "#ef4444", // Red
    "Lost": "#94a3b8", // Slate
    "ReadyForMembership": "#8b5cf6" // Violet
};

export default function ReportsDashboard({ growthData, visitorData, kpiData: initialKpis }: ReportsDashboardProps) {
    const [timeframe, setTimeframe] = useState<KPITimeframe>("month");
    const [activeTab, setActiveTab] = useState<"ANALYTICS" | "KPIS" | "DEPT_REPORTS" | "MEETING_REPORTS" | "FOLLOW_UPS">("ANALYTICS");

    // KPI State
    const [kpis, setKpis] = useState<ChurchKPIs | undefined>(initialKpis);
    const [loadingKpis, setLoadingKpis] = useState(false);

    // Fetch KPIs when timeframe changes
    useEffect(() => {
        if (activeTab === "KPIS") {
            setLoadingKpis(true);
            getChurchKPIs(timeframe).then(data => {
                setKpis(data);
                setLoadingKpis(false);
            });
        }
    }, [timeframe, activeTab]);

    // Derived Stats (Existing)
    const isDemo = growthData.length === 0;
    const finalGrowthData = isDemo ? getDemoGrowthData() : growthData;
    const finalVisitorData = isDemo ? getDemoVisitorData() : visitorData;

    const activeVisitors = useMemo(() => finalVisitorData.filter(v => ['Fresh', 'Returning', 'Regular'].includes(v.status)).length, [finalVisitorData]);
    const retentionRate = useMemo(() => {
        const total = finalVisitorData.length;
        if (total === 0) return 0;
        const retained = finalVisitorData.filter(v => ['Regular', 'ReadyForMembership'].includes(v.status)).length;
        return Math.round((retained / total) * 100);
    }, [finalVisitorData]);

    const statusDistribution = useMemo(() => {
        const counts: Record<string, number> = {};
        finalVisitorData.forEach(v => { counts[v.status] = (counts[v.status] || 0) + 1; });
        return Object.entries(counts).map(([name, value]) => ({ name, value }));
    }, [finalVisitorData]);

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            {/* Header / Controls */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">Analytics & Reports</h2>
                    <p className="text-muted-foreground">Detailed insights into church growth and member health.</p>
                </div>
                {(activeTab === "ANALYTICS" || activeTab === "KPIS") && (
                    <div className="flex items-center gap-2 bg-card p-1 rounded-lg border">
                        {(["week", "month", "quarter", "year"] as const).map((tf) => {
                            if (activeTab === "ANALYTICS" && (tf === "quarter" || tf === "year" || tf === "week")) return null; // Analytics view might typically just show monthly trend, or we can enable all. Keeping consistent for now.
                            return (
                                <button
                                    key={tf}
                                    onClick={() => setTimeframe(tf as KPITimeframe)}
                                    className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all ${timeframe === tf ? "bg-primary text-primary-foreground shadow-sm" : "hover:bg-muted text-muted-foreground"}`}
                                >
                                    {tf.charAt(0).toUpperCase() + tf.slice(1)}
                                </button>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Tabs */}
            <div className="flex items-center gap-4 border-b border-border overflow-x-auto">
                {[
                    { id: "ANALYTICS", label: "Overview & Analytics" },
                    { id: "KPIS", label: "Health & Vitality KPIs" },
                    { id: "DEPT_REPORTS", label: "Department Reports" },
                    { id: "MEETING_REPORTS", label: "Meeting Reports" },
                    { id: "FOLLOW_UPS", label: "Follow Ups" }
                ].map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as any)}
                        className={`pb-3 px-1 text-sm font-medium transition-all border-b-2 whitespace-nowrap ${activeTab === tab.id
                            ? "border-primary text-primary"
                            : "border-transparent text-muted-foreground hover:text-foreground hover:border-border"
                            }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* TAB CONTENT */}

            {/* 1. ANALYTICS (Existing) */}
            {activeTab === "ANALYTICS" && (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <StatsCard label="Total Members" value={isDemo ? "1,248" : "Calculating..."} icon={Users} trend="+12%" trendUp={true} description="vs last month" />
                        <StatsCard label="Active Visitors" value={activeVisitors} icon={UserPlus} trend={isDemo ? "+5%" : undefined} trendUp={true} description="potential members" />
                        <StatsCard label="Retention Rate" value={`${retentionRate}%`} icon={HeartHandshake} trend={retentionRate > 50 ? "Healthy" : "Needs Attn"} trendUp={retentionRate > 50} description="visitor conversion" />
                        <StatsCard label="Avg. Attendance" value={isDemo ? "850" : "0"} icon={Calendar} trend="+3%" trendUp={true} description="last 4 services" />
                    </div>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <ChartCard title="Growth & Attendance Trends" description="New members and first-time visitors over time" className="lg:col-span-2">
                            <div className="h-[300px] w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={finalGrowthData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                                        <defs>
                                            <linearGradient id="colorMembers" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={COLORS.primary} stopOpacity={0.3} /><stop offset="95%" stopColor={COLORS.primary} stopOpacity={0} /></linearGradient>
                                            <linearGradient id="colorVisitors" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={COLORS.success} stopOpacity={0.3} /><stop offset="95%" stopColor={COLORS.success} stopOpacity={0} /></linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.1} />
                                        <XAxis dataKey="period" axisLine={false} tickLine={false} tick={{ fill: 'currentColor', opacity: 0.5, fontSize: 12 }} dy={10} />
                                        <YAxis axisLine={false} tickLine={false} tick={{ fill: 'currentColor', opacity: 0.5, fontSize: 12 }} />
                                        <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)' }} />
                                        <Legend />
                                        <Area type="monotone" dataKey="newMembers" name="New Members" stroke={COLORS.primary} fillOpacity={1} fill="url(#colorMembers)" strokeWidth={2} />
                                        <Area type="monotone" dataKey="visitors" name="First Timers" stroke={COLORS.success} fillOpacity={1} fill="url(#colorVisitors)" strokeWidth={2} />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        </ChartCard>
                        <ChartCard title="Visitor Retention Status" description="Current stage of recent visitors">
                            <div className="h-[300px] w-full flex items-center justify-center">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie data={statusDistribution} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                                            {statusDistribution.map((entry, index) => (<Cell key={`cell-${index}`} fill={STATUS_COLORS[entry.name] || COLORS.slate} />))}
                                        </Pie>
                                        <Tooltip />
                                        <Legend verticalAlign="bottom" height={36} iconType="circle" />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                        </ChartCard>
                    </div>
                </div>
            )}

            {/* 2. KPIs (EXPANDED) */}
            {activeTab === "KPIS" && (
                <div className="space-y-6 animate-in fade-in zoom-in-95 duration-300">
                    {loadingKpis && <div className="text-center py-8 text-muted-foreground animate-pulse">Updating metrics...</div>}
                    {!loadingKpis && kpis && (
                        <>
                            {/* Recommendations Banner */}
                            {kpis.recommendations.length > 0 && (
                                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex gap-4 items-start">
                                    <div className="p-2 bg-amber-100 rounded-full text-amber-600 shrink-0"><Lightbulb className="w-5 h-5" /></div>
                                    <div>
                                        <h3 className="font-semibold text-amber-900 mb-1">AI Insights & Recommendations</h3>
                                        <ul className="list-disc pl-4 space-y-1 text-sm text-amber-800">
                                            {kpis.recommendations.map((rec, i) => (
                                                <li key={i}>{rec}</li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>
                            )}

                            {/* Main Metrics Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">

                                {/* 1. Attendance */}
                                <div className="bg-white border rounded-xl p-6 shadow-sm">
                                    <div className="flex justify-between items-start mb-4">
                                        <h3 className="font-semibold text-slate-700 flex items-center gap-2"><Users className="w-4 h-4" /> Attendance</h3>
                                        <span className="text-2xl font-bold text-foreground">{kpis.attendance.avgWeekly}</span>
                                    </div>
                                    <div className="space-y-2">
                                        <div className="flex justify-between text-xs text-slate-500">
                                            <span>M: {kpis.attendance.breakdown.men}</span>
                                            <span>W: {kpis.attendance.breakdown.women}</span>
                                            <span>C: {kpis.attendance.breakdown.children}</span>
                                        </div>
                                        <div className="flex h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                            <div className="bg-blue-500 text-white" style={{ width: `${(kpis.attendance.breakdown.men / kpis.attendance.avgWeekly) * 100}%` }} />
                                            <div className="bg-pink-500" style={{ width: `${(kpis.attendance.breakdown.women / kpis.attendance.avgWeekly) * 100}%` }} />
                                            <div className="bg-amber-400" style={{ width: `${(kpis.attendance.breakdown.children / kpis.attendance.avgWeekly) * 100}%` }} />
                                        </div>
                                    </div>
                                </div>

                                {/* 2. Finance */}
                                <div className="bg-white border rounded-xl p-6 shadow-sm">
                                    <div className="flex justify-between items-start mb-4">
                                        <h3 className="font-semibold text-slate-700 flex items-center gap-2"><HandCoins className="w-4 h-4" /> Finance</h3>
                                        <span className={`text-xl font-bold ${kpis.finance.netSavings >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
                                            ${kpis.finance.netSavings.toLocaleString()}
                                        </span>
                                    </div>
                                    <div className="grid grid-cols-2 gap-2 text-xs">
                                        <div className="p-2 bg-emerald-50 rounded text-center border border-emerald-100">
                                            <div className="text-emerald-600 font-medium">In</div>
                                            <div>${kpis.finance.income.toLocaleString()}</div>
                                        </div>
                                        <div className="p-2 bg-rose-50 rounded text-center border border-rose-100">
                                            <div className="text-rose-600 font-medium">Out</div>
                                            <div>${kpis.finance.expense.toLocaleString()}</div>
                                        </div>
                                    </div>
                                </div>

                                {/* 3. Spiritual Growth */}
                                <div className="bg-white border rounded-xl p-6 shadow-sm">
                                    <div className="flex justify-between items-start mb-4">
                                        <h3 className="font-semibold text-slate-700 flex items-center gap-2"><Leaf className="w-4 h-4" /> Growth</h3>
                                        <span className="text-xl font-bold text-foreground">{kpis.spiritualGrowth.workersRatio}%</span>
                                    </div>
                                    <p className="text-xs text-slate-500 mb-2">Workforce Ratio</p>
                                    <div className="w-full bg-slate-100 rounded-full h-1.5">
                                        <div className="bg-emerald-500 h-1.5 rounded-full text-white" style={{ width: `${kpis.spiritualGrowth.workersRatio}%` }} />
                                    </div>
                                </div>

                                {/* 4. Evangelism */}
                                <div className="bg-white border rounded-xl p-6 shadow-sm">
                                    <div className="flex justify-between items-start mb-4">
                                        <h3 className="font-semibold text-slate-700 flex items-center gap-2"><Megaphone className="w-4 h-4" /> Evangelism</h3>
                                    </div>
                                    <div className="flex justify-between items-center text-center">
                                        <div>
                                            <div className="text-2xl font-bold text-foreground">{kpis.evangelism.firstTimers}</div>
                                            <div className="text-xs text-slate-500">Visitors</div>
                                        </div>
                                        <div className="h-8 w-px bg-slate-200" />
                                        <div>
                                            <div className="text-2xl font-bold text-foreground">{kpis.evangelism.converts}</div>
                                            <div className="text-xs text-slate-500">Saved</div>
                                        </div>
                                    </div>
                                </div>

                                {/* 5. Leadership (NEW) */}
                                <div className="bg-white border rounded-xl p-6 shadow-sm">
                                    <div className="flex justify-between items-start mb-4">
                                        <h3 className="font-semibold text-slate-700 flex items-center gap-2"><Award className="w-4 h-4" /> Leadership</h3>
                                        <span className="text-xl font-bold text-foreground">{kpis.leadership.leaderToMemberRatio}</span>
                                    </div>
                                    <div className="text-sm text-slate-500">
                                        <span className="font-semibold text-foreground">{kpis.leadership.totalLeaders}</span> Active Leaders
                                    </div>
                                    <p className="text-xs text-slate-400 mt-1">Target Ratio: 1:10</p>
                                </div>

                                {/* 6. Life Events (NEW) */}
                                <div className="bg-white border rounded-xl p-6 shadow-sm">
                                    <div className="flex justify-between items-start mb-4">
                                        <h3 className="font-semibold text-slate-700 flex items-center gap-2"><Heart className="w-4 h-4" /> Life Events</h3>
                                    </div>
                                    <div className="grid grid-cols-2 gap-2 text-xs">
                                        <div className="flex justify-between"><span>Weddings:</span> <b>{kpis.lifeEvents.weddings}</b></div>
                                        <div className="flex justify-between"><span>Births:</span> <b>{kpis.lifeEvents.newBirths}</b></div>
                                        <div className="flex justify-between"><span>Dedications:</span> <b>{kpis.lifeEvents.dedications}</b></div>
                                        <div className="flex justify-between"><span>Funerals:</span> <b>{kpis.lifeEvents.funerals}</b></div>
                                    </div>
                                </div>

                                {/* 7. Ministry Effectiveness (NEW) */}
                                <div className="bg-white border rounded-xl p-6 shadow-sm">
                                    <div className="flex justify-between items-start mb-4">
                                        <h3 className="font-semibold text-slate-700 flex items-center gap-2"><Activity className="w-4 h-4" /> Ministry</h3>
                                        <div className="flex items-center gap-1">
                                            <span className="text-xl font-bold text-foreground">{kpis.ministry.feedbackScore}</span>
                                            <span className="text-xs text-slate-400">/5.0</span>
                                        </div>
                                    </div>
                                    <div className="text-sm text-slate-500">
                                        Avg Program Attendance: <b>{kpis.ministry.avgProgramAttendance}</b>
                                    </div>
                                </div>

                                {/* 8. Digital (NEW) */}
                                <div className="bg-white border rounded-xl p-6 shadow-sm">
                                    <div className="flex justify-between items-start mb-4">
                                        <h3 className="font-semibold text-slate-700 flex items-center gap-2"><Signal className="w-4 h-4" /> Digital</h3>
                                    </div>
                                    <div className="space-y-2 text-sm">
                                        <div className="flex justify-between">
                                            <span className="text-slate-500">App Users</span>
                                            <span className="font-medium">{kpis.digital.appActiveUsers}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-slate-500">Broadcasts</span>
                                            <span className="font-medium">{kpis.digital.broadcastsSent}</span>
                                        </div>
                                    </div>
                                </div>

                            </div>
                        </>
                    )}
                </div>
            )}

            {activeTab === "DEPT_REPORTS" && <DepartmentReportsTab />}
            {activeTab === "MEETING_REPORTS" && <MeetingReportsTab />}
            {activeTab === "FOLLOW_UPS" && <FollowUpsTab />}
        </div>
    );
}

// --- DEMO DATA GENERATORS ---

function getDemoGrowthData() {
    return [
        { period: "Jan", newMembers: 12, visitors: 24, total: 36 },
        { period: "Feb", newMembers: 19, visitors: 30, total: 49 },
        { period: "Mar", newMembers: 15, visitors: 45, total: 60 },
        { period: "Apr", newMembers: 22, visitors: 38, total: 60 },
        { period: "May", newMembers: 28, visitors: 55, total: 83 },
        { period: "Jun", newMembers: 35, visitors: 48, total: 83 },
    ];
}

function getDemoVisitorData(): VisitorStatus[] {
    return [
        { memberId: "1", name: "Sarah Johnson", firstVisitDate: new Date(), lastVisitDate: new Date(), visitCount: 5, status: "ReadyForMembership", daysSinceLast: 2 },
        { memberId: "2", name: "Michael Chen", firstVisitDate: new Date(), lastVisitDate: new Date(), visitCount: 1, status: "Fresh", daysSinceLast: 1 },
        { memberId: "3", name: "David Okon", firstVisitDate: new Date(), lastVisitDate: new Date(Date.now() - 86400000 * 25), visitCount: 3, status: "AtRisk", daysSinceLast: 25 },
        { memberId: "4", name: "Emily Davis", firstVisitDate: new Date(), lastVisitDate: new Date(), visitCount: 3, status: "Returning", daysSinceLast: 4 },
        { memberId: "5", name: "James Wilson", firstVisitDate: new Date(), lastVisitDate: new Date(Date.now() - 86400000 * 5), visitCount: 8, status: "Returning", daysSinceLast: 5 },
    ];
}
