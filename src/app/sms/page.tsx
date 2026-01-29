import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import {
    MessageSquare,
    Send,
    History,
    Users,
    Plus,
    Search,
    ChevronRight,
    CheckCircle2,
    XCircle
} from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";

export const dynamic = 'force-dynamic';

export default async function CommunicationHub() {
    // Fetch recent messages
    const recentMessages = await prisma.message.findMany({
        take: 10,
        orderBy: { sentAt: 'desc' }
    });

    return (
        <div className="p-8 space-y-8 bg-[#0f172a] min-h-screen text-slate-200">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-white tracking-tight">Communication Hub</h1>
                    <p className="text-slate-400 mt-1">Send SMS and Email blasts to your congregation or specific groups.</p>
                </div>
                <div className="flex gap-3">
                    <Link href="/sms/new" className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg shadow-lg shadow-blue-500/25 font-semibold transition-all hover:scale-105 flex items-center gap-2">
                        <Send className="h-4 w-4" />
                        <span>Send Message</span>
                    </Link>
                </div>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                    { label: "Messages Sent (Month)", value: 1240, icon: MessageSquare, color: "text-blue-400", bg: "bg-blue-500/10" },
                    { label: "Delivery Rate", value: "98.2%", icon: CheckCircle2, color: "text-emerald-400", bg: "bg-emerald-500/10" },
                    { label: "Reach (Total)", value: 450, icon: Users, color: "text-indigo-400", bg: "bg-indigo-500/10" },
                ].map((stat, i) => (
                    <div key={i} className={`p-6 ${stat.bg} border border-white/5 rounded-2xl backdrop-blur-sm`}>
                        <div className="flex items-center gap-4">
                            <div className={`p-3 rounded-xl bg-slate-950 border border-slate-800/50 ${stat.color}`}>
                                <stat.icon className="h-6 w-6" />
                            </div>
                            <div>
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{stat.label}</p>
                                <h3 className="text-2xl font-bold text-white tracking-tight">{stat.value}</h3>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Message History & Quick Targets */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Recent History (2/3 width) */}
                <div className="lg:col-span-2 space-y-6">
                    <h2 className="text-xl font-bold text-white flex items-center gap-2">
                        <History className="h-5 w-5 text-blue-500" /> Recent Message Blasts
                    </h2>

                    <div className="bg-slate-900/50 border border-slate-800 rounded-2xl overflow-hidden backdrop-blur-sm">
                        <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-950/20">
                            <h3 className="text-sm font-bold text-slate-300">Sent History</h3>
                            <Link href="/sms/history" className="text-xs text-blue-400 hover:text-blue-300 transition-colors">View All</Link>
                        </div>
                        <div className="divide-y divide-slate-800">
                            {recentMessages.length === 0 ? (
                                <div className="py-12 text-center text-slate-500">
                                    No messages sent yet.
                                </div>
                            ) : (
                                recentMessages.map((msg) => (
                                    <div key={msg.id} className="p-6 hover:bg-slate-800/30 transition-colors group">
                                        <div className="flex items-start justify-between mb-3">
                                            <div className="space-y-1">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{msg.recipientType}</span>
                                                    <Badge variant={msg.status === "SENT" ? "success" : "destructive"} className="text-[9px]">
                                                        {msg.status}
                                                    </Badge>
                                                </div>
                                                <p className="text-slate-200 font-medium line-clamp-1">{msg.body}</p>
                                            </div>
                                            <span className="text-xs text-slate-500 font-medium">{format(new Date(msg.sentAt), "MMM d, h:mm a")}</span>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <span className="text-[10px] text-slate-500 flex items-center gap-1.5"><Users className="h-3 w-3" /> {msg.recipientCount} Recipients</span>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>

                {/* Sidebar: Quick Segments & Templates */}
                <div className="space-y-6">
                    <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 backdrop-blur-md">
                        <h3 className="text-lg font-bold text-white mb-4">Quick Targets</h3>
                        <div className="space-y-3">
                            {[
                                { label: "All Members", count: 420 },
                                { label: "First-time Visitors", count: 12 },
                                { label: "Department Leaders", count: 24 },
                                { label: "Teens Ministry", count: 58 },
                            ].map((segment, i) => (
                                <button key={i} className="w-full flex items-center justify-between p-3 bg-slate-950/50 rounded-xl border border-slate-800/50 hover:border-blue-500/50 hover:bg-blue-500/5 transition-all group">
                                    <span className="text-sm font-medium text-slate-300 group-hover:text-white">{segment.label}</span>
                                    <div className="flex items-center gap-2">
                                        <span className="text-[10px] font-bold text-slate-500">{segment.count}</span>
                                        <ChevronRight className="h-3 w-3 text-slate-600 group-hover:text-white transition-all transform group-hover:translate-x-0.5" />
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="bg-gradient-to-br from-blue-900/40 to-slate-900/80 border border-blue-500/20 rounded-2xl p-6 relative overflow-hidden group">
                        <div className="absolute -top-4 -right-4 opacity-5 group-hover:opacity-10 transition-opacity">
                            <Send className="h-32 w-32 text-white" />
                        </div>
                        <h3 className="text-lg font-bold text-white mb-2">Smart Templates</h3>
                        <p className="text-blue-200 text-xs mb-4">Save time with predefined message templates for Sundays, Birthdays, and Events.</p>
                        <button className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl transition-all uppercase tracking-widest shadow-lg shadow-blue-500/20">
                            Open Library
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
