
import { getPlatformStats } from "@/app/actions/super-admin";
import Link from "next/link";
import {
    Users,
    Church,
    CreditCard,
    TrendingUp,
    ChevronRight,
    Activity
} from "lucide-react";

export default async function SuperAdminPage() {
    const stats = await getPlatformStats();

    if (!stats) return (
        <div className="flex h-screen items-center justify-center text-white">
            Unauthorized or Error Loading Stats
        </div>
    );

    const cards = [
        { label: "Total Churches", value: stats.totalTenants, icon: Church, color: "text-blue-500", bg: "bg-blue-500/10" },
        { label: "Monthly Revenue", value: `$${stats.totalRevenue?.toFixed(2) || '0.00'}`, icon: CreditCard, color: "text-emerald-500", bg: "bg-emerald-500/10" },
        { label: "Active Members", value: stats.totalMembers, icon: Users, color: "text-purple-500", bg: "bg-purple-500/10" },
        { label: "Active Subscriptions", value: stats.activeSubscriptions, icon: Activity, color: "text-amber-500", bg: "bg-amber-500/10" },
    ];

    return (
        <div className="p-8 max-w-7xl mx-auto">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-white mb-2">Platform Overview</h1>
                <p className="text-white/50">Rhema Suite Super Admin Control Center</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                {cards.map((card, index) => (
                    <div
                        key={card.label}
                        className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[2rem] p-6 transition-all duration-300 hover:scale-[1.02] hover:bg-white/[0.08] hover:border-white/20 group animate-in fade-in slide-in-from-bottom-4"
                        style={{ animationDelay: `${index * 100}ms` }}
                    >
                        <div className={`p-4 rounded-2xl ${card.bg} w-14 h-14 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500`}>
                            <card.icon className={`h-7 w-7 ${card.color}`} />
                        </div>
                        <p className="text-white/40 text-sm font-semibold tracking-wide mb-1 uppercase">{card.label}</p>
                        <h2 className="text-4xl font-bold text-white tracking-tight">{card.value}</h2>
                    </div>
                ))}
            </div>

            {/* Main Content Sections */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Recent Churches List */}
                <div className="lg:col-span-2 bg-[#111] border border-white/10 rounded-2xl overflow-hidden">
                    <div className="px-8 py-6 border-b border-white/10 flex justify-between items-center">
                        <h2 className="text-xl font-bold text-white">Recent Registrations</h2>
                        <Link href="/super-admin/tenants" className="text-blue-500 text-sm hover:underline flex items-center gap-1">
                            View All <ChevronRight className="h-4 w-4" />
                        </Link>
                    </div>
                    <div className="divide-y divide-white/5">
                        {stats.recentTenants.map((tenant) => (
                            <div key={tenant.id} className="px-8 py-4 flex items-center justify-between hover:bg-white/[0.02]">
                                <div className="flex items-center gap-4">
                                    <div className="h-10 w-10 bg-white/5 rounded-lg flex items-center justify-center font-bold text-white">
                                        {tenant.name.charAt(0)}
                                    </div>
                                    <div>
                                        <h3 className="text-white font-medium">{tenant.name}</h3>
                                        <p className="text-xs text-white/40">{tenant.subdomain}.church.org</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-sm text-white font-medium">{tenant.subscription?.plan?.name || "No Plan"}</p>
                                    <p className="text-xs text-white/40">{tenant._count.members} Members</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Growth Sidebar/Widget */}
                <div className="bg-[#111] border border-white/10 rounded-2xl p-8">
                    <div className="flex items-center gap-2 text-white mb-6">
                        <TrendingUp className="h-5 w-5 text-emerald-500" />
                        <h2 className="text-lg font-bold">Growth Insights</h2>
                    </div>
                    <div className="space-y-6">
                        <div>
                            <div className="flex justify-between text-sm mb-2">
                                <span className="text-white/60">New Churches (30d)</span>
                                <span className="text-emerald-500">+12%</span>
                            </div>
                            <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                                <div className="h-full bg-emerald-500 w-[65%] text-white" />
                            </div>
                        </div>
                        <div>
                            <div className="flex justify-between text-sm mb-2">
                                <span className="text-white/60">Conversion Rate</span>
                                <span className="text-blue-500">8.4%</span>
                            </div>
                            <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                                <div className="h-full bg-blue-500 w-[42%] text-white" />
                            </div>
                        </div>
                        <div className="pt-6 border-t border-white/10">
                            <p className="text-white/40 text-xs mb-4">
                                Platform usage is increasing across 85% of active tenants.
                            </p>
                            <button className="w-full py-2 bg-white/5 hover:bg-white/10 text-white rounded-lg text-sm transition-colors">
                                Download Growth Report
                            </button>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}
