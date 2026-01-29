import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import {
    Users,
    UserPlus,
    AlertCircle,
    Search,
    Filter,
    MoreHorizontal,
    ArrowUpRight,
    TrendingUp
} from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";

export const dynamic = 'force-dynamic';

export default async function PeoplePage() {
    // Fetch real data
    const totalMembers = await prisma.member.count();
    const newMembersThisMonth = await prisma.member.count({
        where: {
            joinedAt: {
                gte: new Date(new Date().setDate(1)) // 1st of current month
            }
        }
    });

    const visitors = await prisma.member.count({
        where: { status: "VISITOR" }
    });

    // Mock trend (would be calculated in real app)
    const growthRate = "+2.5%";

    const recentMembers = await prisma.member.findMany({
        take: 10,
        orderBy: { joinedAt: 'desc' },
        include: { household: true }
    });

    return (
        <div className="p-8 space-y-8 bg-[#0f172a] min-h-screen text-slate-200">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-white tracking-tight">People & Groups</h1>
                    <p className="text-slate-400 mt-1">Manage your congregation, families, and visitors.</p>
                </div>
                <div className="flex gap-3">
                    <button className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg border border-slate-700 font-medium transition-colors flex items-center gap-2">
                        <Filter className="h-4 w-4" />
                        <span>Filter</span>
                    </button>
                    <Link href="/people/new" className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg shadow-lg shadow-indigo-500/25 font-semibold transition-all hover:scale-105 flex items-center gap-2">
                        <UserPlus className="h-4 w-4" />
                        <span>Add Person</span>
                    </Link>
                </div>
            </div>

            {/* Smart Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    { label: "Total People", value: totalMembers, icon: Users, color: "text-indigo-400", change: "+12 this week" },
                    { label: "New Guests (Month)", value: newMembersThisMonth, icon: UserPlus, color: "text-emerald-400", change: "+5 vs last mo" },
                    { label: "Active Visitors", value: visitors, icon: Search, color: "text-amber-400", change: "Needs Follow-up" },
                    { label: "Growth Rate", value: growthRate, icon: TrendingUp, color: "text-sky-400", change: "Steady increase" },
                ].map((stat, i) => (
                    <div key={i} className="group relative p-6 bg-slate-900/50 border border-slate-800/50 rounded-2xl backdrop-blur-sm hover:bg-slate-800/50 transition-all duration-300 hover:border-slate-700">
                        <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl" />
                        <div className="flex justify-between items-start mb-4">
                            <div className={`p-3 rounded-xl bg-slate-950 border border-slate-800/50 ${stat.color}`}>
                                <stat.icon className="h-6 w-6" />
                            </div>
                            <span className="flex items-center text-xs font-medium text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded-full border border-emerald-500/20">
                                <ArrowUpRight className="h-3 w-3 mr-1" />
                                {stat.change}
                            </span>
                        </div>
                        <div className="space-y-1">
                            <p className="text-sm font-medium text-slate-400">{stat.label}</p>
                            <h3 className="text-3xl font-bold text-white tracking-tight">{stat.value}</h3>
                        </div>
                    </div>
                ))}
            </div>

            {/* Main Content Area */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Members List (2/3 width) */}
                <div className="lg:col-span-2 bg-slate-900/50 border border-slate-800 rounded-2xl overflow-hidden backdrop-blur-sm">
                    <div className="p-6 border-b border-slate-800 flex items-center justify-between">
                        <h2 className="text-lg font-bold text-white">Recent Members</h2>
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                            <input
                                type="text"
                                placeholder="Search..."
                                className="bg-slate-950 border border-slate-800 rounded-lg pl-10 pr-4 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 w-64"
                            />
                        </div>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-950/50 text-slate-400 font-medium">
                                <tr>
                                    <th className="px-6 py-4">Name</th>
                                    <th className="px-6 py-4">Status</th>
                                    <th className="px-6 py-4">Family</th>
                                    <th className="px-6 py-4">Joined</th>
                                    <th className="px-6 py-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800">
                                {recentMembers.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                                            No members found. Start by adding one!
                                        </td>
                                    </tr>
                                ) : (
                                    recentMembers.map((member) => (
                                        <tr key={member.id} className="hover:bg-slate-800/30 transition-colors group">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="h-9 w-9 rounded-full bg-gradient-to-br from-slate-700 to-slate-600 flex items-center justify-center text-white font-bold text-xs ring-2 ring-transparent group-hover:ring-indigo-500/50 transition-all">
                                                        {member.firstName[0]}{member.lastName[0]}
                                                    </div>
                                                    <div>
                                                        <p className="font-semibold text-white group-hover:text-indigo-300 transition-colors">{member.firstName} {member.lastName}</p>
                                                        <p className="text-xs text-slate-500">{member.email || "No email"}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <Badge variant={
                                                    member.status === "MEMBER" ? "default" :
                                                        member.status === "VISITOR" ? "warning" :
                                                            member.status === "LEADER" ? "success" : "secondary"
                                                }>
                                                    {member.status}
                                                </Badge>
                                            </td>
                                            <td className="px-6 py-4 text-slate-400">
                                                {member.household?.name || <span className="text-slate-600 italic">No Family</span>}
                                            </td>
                                            <td className="px-6 py-4 text-slate-400">
                                                {format(new Date(member.joinedAt), "MMM d, yyyy")}
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <button className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors">
                                                    <MoreHorizontal className="h-4 w-4" />
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Sidebar Info (Households & Quick Actions) */}
                <div className="space-y-6">
                    <div className="bg-indigo-600/10 border border-indigo-500/20 rounded-2xl p-6 relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-8 opacity-10">
                            <Users className="h-32 w-32 text-indigo-500" />
                        </div>
                        <h3 className="text-lg font-bold text-white mb-2 relative z-10">Household Management</h3>
                        <p className="text-indigo-200 text-sm mb-6 relative z-10">Group members into families for better communication and care.</p>
                        <Link href="/people/households" className="block w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-500 text-white text-center rounded-xl font-medium transition-colors relative z-10 shadow-lg shadow-indigo-500/20">
                            Manage Households
                        </Link>
                    </div>

                    <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6">
                        <h3 className="text-lg font-bold text-white mb-4">Needs Attention</h3>
                        <div className="space-y-4">
                            {[1, 2, 3].map((_, i) => (
                                <div key={i} className="flex items-center gap-3 p-3 bg-slate-950 rounded-xl border border-slate-800/50">
                                    <div className="p-2 rounded-full bg-amber-500/10 text-amber-500">
                                        <AlertCircle className="h-4 w-4" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-slate-200">Missing Contact Info</p>
                                        <p className="text-xs text-slate-500">3 Members need updates</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
