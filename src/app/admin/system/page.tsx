"use client";

import { useState } from "react";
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
    ExternalLink
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function SystemAdminPage() {
    const [activeTab, setActiveTab] = useState("OVERVIEW");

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
                    label="Total Users"
                    value="12,450"
                    trend="+12%"
                    icon={Users}
                    color="text-indigo-600"
                    bg="bg-indigo-50"
                />
                <StatCard
                    label="Active Now"
                    value="432"
                    trend="+5%"
                    icon={Activity}
                    color="text-emerald-600"
                    bg="bg-emerald-50"
                />
                <StatCard
                    label="Flagged Content"
                    value="18"
                    trend="+2"
                    icon={Flag}
                    color="text-orange-600"
                    bg="bg-orange-50"
                />
                <StatCard
                    label="Banned Users"
                    value="5"
                    trend="0"
                    icon={Ban}
                    color="text-red-600"
                    bg="bg-red-50"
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
            {activeTab === "ACCOUNTS" && <AccountsTable />}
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
                    <span className="text-xs font-bold text-emerald-600 mb-1">{trend}</span>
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
                            <p className="font-bold text-orange-800 text-sm">Failed Login Rate Spike</p>
                            <p className="text-orange-600 text-xs mt-1">Detected 500+ failed attempts from IP 192.168.x.x</p>
                            <p className="text-orange-500 text-[10px] mt-2 font-mono">10 mins ago</p>
                        </div>
                    </div>
                    <div className="flex gap-4 p-4 bg-slate-50 border border-slate-100 rounded-xl">
                        <ShieldAlert className="w-5 h-5 text-slate-400 flex-shrink-0" />
                        <div>
                            <p className="font-bold text-slate-700 text-sm">New Admin Access Granted</p>
                            <p className="text-slate-500 text-xs mt-1">User 'Sarah Jenkins' was promoted to Admin</p>
                            <p className="text-slate-400 text-[10px] mt-2 font-mono">2 hours ago</p>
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
            <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-xl flex items-center gap-3 text-yellow-800 text-sm">
                <AlertTriangle className="w-5 h-5 text-yellow-600" />
                <span className="font-bold">Attention:</span> 3 new items require review.
            </div>

            <div className="grid gap-4">
                {[1, 2, 3].map((i) => (
                    <div key={i} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-6">
                        <div className="flex-1">
                            <div className="flex items-center gap-3 mb-3">
                                <Avatar className="w-8 h-8">
                                    <AvatarFallback>M</AvatarFallback>
                                </Avatar>
                                <div>
                                    <p className="text-sm font-bold text-slate-900">Michael Scott</p>
                                    <p className="text-xs text-slate-500">Posted in #general</p>
                                </div>
                                <span className="ml-auto text-xs bg-slate-100 px-2 py-1 rounded font-mono text-slate-500">
                                    Reported by 2 users
                                </span>
                            </div>
                            <div className="p-4 bg-slate-50 rounded-xl text-slate-700 text-sm italic mb-4">
                                "This is a potentially inappropriate message that was flagged by the automated system for review..."
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Triggers:</span>
                                <span className="px-2 py-0.5 bg-red-100 text-red-700 rounded text-[10px] font-bold">Harassment</span>
                                <span className="px-2 py-0.5 bg-orange-100 text-orange-700 rounded text-[10px] font-bold">Profanity</span>
                            </div>
                        </div>
                        <div className="flex flex-col gap-2 min-w-[150px] border-l border-slate-100 pl-6 justify-center">
                            <button className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition-colors">
                                Allow Content
                            </button>
                            <button className="w-full py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg text-xs font-bold transition-colors">
                                Delete & Warn
                            </button>
                            <button className="w-full py-2 bg-red-100 hover:bg-red-200 text-red-600 rounded-lg text-xs font-bold transition-colors">
                                Ban User
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}

function AccountsTable() {
    return (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
            <div className="p-4 border-b border-slate-200 flex gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search users by name, email, or ID..."
                        className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                </div>
            </div>
            <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-medium">
                    <tr>
                        <th className="px-6 py-4">User</th>
                        <th className="px-6 py-4">Status</th>
                        <th className="px-6 py-4">Role</th>
                        <th className="px-6 py-4">Joined</th>
                        <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {[1, 2, 3, 4, 5].map((i) => (
                        <tr key={i} className="hover:bg-slate-50/50">
                            <td className="px-6 py-4">
                                <div className="flex items-center gap-3">
                                    <Avatar className="w-8 h-8">
                                        <AvatarFallback className="bg-indigo-100 text-indigo-700 font-bold">JD</AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <p className="font-bold text-slate-900">John Doe</p>
                                        <p className="text-xs text-slate-500">john.doe@example.com</p>
                                    </div>
                                </div>
                            </td>
                            <td className="px-6 py-4">
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                                    Active
                                </span>
                            </td>
                            <td className="px-6 py-4 text-slate-600">Member</td>
                            <td className="px-6 py-4 text-slate-500">Jan 24, 2025</td>
                            <td className="px-6 py-4 text-right">
                                <button className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 text-white rounded-lg text-xs font-bold hover:bg-slate-800 transition-colors shadow-lg shadow-slate-900/20">
                                    <Eye className="w-3 h-3" />
                                    Access Account
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}
