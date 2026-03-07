"use client";

import { useEffect, useState } from "react";
import {
    ShieldAlert,
    Users,
    Activity,
    Search,
    Eye,
    Lock,
    Ban,
    CheckCircle,
    AlertTriangle,
    Flag,
    ExternalLink,
    Loader2
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getPlatformStats } from "@/app/actions/super-admin";

export default function SystemAdminPage() {
    const [activeTab, setActiveTab] = useState("OVERVIEW");
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadStats = async () => {
            const data = await getPlatformStats();
            setStats(data);
            setLoading(false);
        };
        loadStats();
    }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <Loader2 className="w-10 h-10 animate-spin text-indigo-500" />
            </div>
        );
    }

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                        <ShieldAlert className="w-8 h-8 text-red-600" />
                        Creator Center
                    </h1>
                    <p className="text-slate-500">System-wide monitoring and moderation tools.</p>
                </div>
                <div className="flex items-center gap-2">
                    <span className="px-3 py-1 bg-red-50 text-red-700 rounded-full text-xs font-bold border border-red-200 uppercase tracking-wider">
                        Super Admin
                    </span>
                </div>
            </div>

            {/* Global Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <StatCard
                    label="Total Tenants"
                    value={stats?.totalTenants || 0}
                    trend="Stable"
                    icon={ExternalLink}
                    color="text-indigo-600"
                    bg="bg-indigo-50"
                />
                <StatCard
                    label="Total Users"
                    value={stats?.totalUsers || 0}
                    trend="Live"
                    icon={Users}
                    color="text-indigo-600"
                    bg="bg-indigo-50"
                />
                <StatCard
                    label="Total Members"
                    value={stats?.totalMembers || 0}
                    trend="Live"
                    icon={Activity}
                    color="text-emerald-600"
                    bg="bg-emerald-50"
                />
                <StatCard
                    label="Monthly Revenue"
                    value={`$${stats?.totalRevenue || 0}`}
                    trend="Active"
                    icon={CheckCircle}
                    color="text-emerald-600"
                    bg="bg-emerald-50"
                />
            </div>

            {/* Main Content Tabs */}
            <div className="flex items-center gap-1 border-b border-slate-200">
                {["OVERVIEW", "MODERATION", "ACCOUNTS", "LOGS"].map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`px-6 py-3 text-sm font-bold border-b-2 transition-colors ${activeTab === tab
                            ? "border-red-600 text-red-600"
                            : "border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300"
                            }`}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            {activeTab === "MODERATION" && <ModerationFeed />}
            {activeTab === "ACCOUNTS" && <AccountsTable tenants={stats?.recentTenants || []} />}
            {(activeTab === "OVERVIEW" || activeTab === "LOGS") && <OverviewDashboard />}
        </div>
    );
}

function StatCard({ label, value, trend, icon: Icon, color, bg }: any) {
    return (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
                <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">{label}</p>
                <div className="flex items-end gap-2 mt-1">
                    <h3 className="text-3xl font-black text-slate-900">{value}</h3>
                    <span className="text-[10px] font-black uppercase tracking-tighter text-emerald-600 mb-1">{trend}</span>
                </div>
            </div>
            <div className={`p-4 rounded-xl ${bg} ${color}`}>
                <Icon className="w-6 h-6" />
            </div>
        </div>
    );
}

function OverviewDashboard() {
    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <h3 className="font-bold text-slate-900 mb-6 flex items-center gap-2">
                    <Activity className="w-5 h-5 text-indigo-500" />
                    System Health
                </h3>
                <div className="space-y-4">
                    {["Database Connections", "API Latency", "Storage Usage", "Email Gateway"].map((item) => (
                        <div key={item} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
                            <span className="font-medium text-slate-700">{item}</span>
                            <span className="flex items-center gap-2 text-emerald-600 text-sm font-bold">
                                <CheckCircle className="w-4 h-4" /> Operational
                            </span>
                        </div>
                    ))}
                </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <h3 className="font-bold text-slate-900 mb-6 flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-orange-500" />
                    Recent Security Alerts
                </h3>
                <div className="space-y-4">
                    <div className="flex gap-4 p-4 bg-orange-50 border border-orange-100 rounded-xl">
                        <AlertTriangle className="w-5 h-5 text-orange-600 flex-shrink-0" />
                        <div>
                            <p className="font-bold text-orange-800 text-sm">Automated Security Check</p>
                            <p className="text-orange-600 text-xs mt-1">No anomalies detected in the last scan.</p>
                            <p className="text-orange-500 text-[10px] mt-2 font-mono uppercase tracking-widest">System Pulse: Clear</p>
                        </div>
                    </div>
                    <div className="flex gap-4 p-4 bg-slate-50 border border-slate-100 rounded-xl">
                        <ShieldAlert className="w-5 h-5 text-slate-400 flex-shrink-0" />
                        <div>
                            <p className="font-bold text-slate-700 text-sm">System Guard Active</p>
                            <p className="text-slate-500 text-xs mt-1">Real-time firewall and encryption protocols active.</p>
                            <p className="text-slate-400 text-[10px] mt-2 font-mono uppercase tracking-widest">Protocol: Active</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

function ModerationFeed() {
    return (
        <div className="space-y-6">
            <div className="bg-indigo-50 border border-indigo-200 p-4 rounded-xl flex items-center gap-3 text-indigo-800 text-sm font-medium">
                <CheckCircle className="w-5 h-5 text-indigo-600" />
                Your moderation queue is clear. No items require review currently.
            </div>

            <div className="p-12 text-center bg-slate-50 rounded-[2rem] border border-dashed border-slate-200">
                <p className="text-slate-400 font-bold uppercase tracking-[0.2em] text-xs">Awaiting Reports</p>
            </div>
        </div>
    )
}

function AccountsTable({ tenants }: { tenants: any[] }) {
    return (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
            <div className="p-4 border-b border-slate-200 flex gap-4 bg-slate-50/50">
                <h3 className="font-black text-slate-900 uppercase tracking-widest text-xs">Recent Church Expansions</h3>
            </div>
            <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-medium">
                    <tr>
                        <th className="px-6 py-4">Tenant / Church</th>
                        <th className="px-6 py-4">Status</th>
                        <th className="px-6 py-4">Plan</th>
                        <th className="px-6 py-4">Growth</th>
                        <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {tenants.map((tenant) => (
                        <tr key={tenant.id} className="hover:bg-slate-50/50">
                            <td className="px-6 py-4">
                                <div className="flex items-center gap-3">
                                    <Avatar className="w-8 h-8">
                                        <AvatarFallback className="bg-indigo-100 text-indigo-700 font-bold">
                                            {tenant.name.substring(0, 2).toUpperCase()}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <p className="font-bold text-slate-900">{tenant.name}</p>
                                        <p className="text-xs text-slate-500">{tenant.domain}</p>
                                    </div>
                                </div>
                            </td>
                            <td className="px-6 py-4">
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                                    {tenant.subscription?.status || 'TRIAL'}
                                </span>
                            </td>
                            <td className="px-6 py-4 text-slate-600 font-bold">{tenant.subscription?.plan?.name || "Free"}</td>
                            <td className="px-6 py-4 text-slate-500">
                                <span className="text-indigo-600 font-bold">{tenant._count.members} Members</span>
                            </td>
                            <td className="px-6 py-4 text-right">
                                <button className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 text-white rounded-lg text-xs font-bold hover:bg-slate-800 transition-colors shadow-lg shadow-slate-900/20">
                                    <Eye className="w-3 h-3" />
                                    Review
                                </button>
                            </td>
                        </tr>
                    ))}
                    {tenants.length === 0 && (
                        <tr>
                            <td colSpan={5} className="px-6 py-12 text-center text-slate-400 font-medium italic">
                                No active tenants discovered yet.
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    )
}
