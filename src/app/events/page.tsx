import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import {
    Calendar,
    Clock,
    Music,
    Users,
    ListChecks,
    Plus,
    Search,
    ChevronRight,
    PlayCircle
} from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";

export const dynamic = 'force-dynamic';

export default async function ServicePlanningPage() {
    // Fetch upcoming services
    const upcomingEvents = await prisma.event.findMany({
        where: {
            date: { gte: new Date() }
        },
        orderBy: { date: 'asc' },
        take: 5
    });

    return (
        <div className="p-8 space-y-8 bg-[#0f172a] min-h-screen text-slate-200">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-white tracking-tight">Service & Worship Planning</h1>
                    <p className="text-slate-400 mt-1">Design service flows, manage song lists, and schedule volunteer teams.</p>
                </div>
                <div className="flex gap-3">
                    <button className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg border border-slate-700 font-medium transition-colors flex items-center gap-2">
                        <Music className="h-4 w-4" />
                        <span>Song Library</span>
                    </button>
                    <Link href="/events/new" className="px-5 py-2 bg-pink-600 hover:bg-pink-500 text-white rounded-lg shadow-lg shadow-pink-500/25 font-semibold transition-all hover:scale-105 flex items-center gap-2">
                        <Plus className="h-4 w-4" />
                        <span>Plan Service</span>
                    </Link>
                </div>
            </div>

            {/* Service Planning Tools Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                    { label: "Upcoming Services", count: upcomingEvents.length, icon: Calendar, color: "text-pink-400", bg: "bg-pink-500/10" },
                    { label: "Active Rosters", count: 4, icon: Users, color: "text-sky-400", bg: "bg-sky-500/10" },
                    { label: "Song Repertoire", count: 124, icon: Music, color: "text-amber-400", bg: "bg-amber-500/10" },
                ].map((tool, i) => (
                    <div key={i} className={`p-6 ${tool.bg} border border-white/5 rounded-2xl backdrop-blur-sm group hover:border-white/10 transition-all`}>
                        <div className="flex items-center gap-4">
                            <div className={`p-3 rounded-xl bg-slate-950 border border-slate-800/50 ${tool.color}`}>
                                <tool.icon className="h-6 w-6" />
                            </div>
                            <div>
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{tool.label}</p>
                                <h3 className="text-2xl font-bold text-white tracking-tight">{tool.count}</h3>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Main Planning Workspace */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Upcoming Service Run Sheets (2/3 width) */}
                <div className="lg:col-span-2 space-y-6">
                    <h2 className="text-xl font-bold text-white flex items-center gap-2">
                        <ListChecks className="h-5 w-5 text-pink-500" /> Upcoming Run Sheets
                    </h2>

                    <div className="space-y-4">
                        {upcomingEvents.length === 0 ? (
                            <div className="py-12 text-center bg-slate-900/30 border border-slate-800 border-dashed rounded-2xl text-slate-500">
                                No services planned yet. Click &quot;Plan Service&quot; to start.
                            </div>
                        ) : (
                            upcomingEvents.map((event) => (
                                <div key={event.id} className="p-6 bg-slate-900/50 border border-slate-800 rounded-2xl hover:bg-slate-800/50 transition-all group cursor-pointer relative overflow-hidden">
                                    <div className="absolute top-0 right-0 p-6 opacity-0 group-hover:opacity-10 transition-opacity">
                                        <PlayCircle className="h-24 w-24 text-pink-500" />
                                    </div>
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="flex items-center gap-4">
                                            <div className="flex flex-col items-center justify-center w-14 h-14 bg-slate-950 border border-slate-800 rounded-xl group-hover:border-pink-500/50 transition-colors">
                                                <span className="text-xs font-bold text-pink-500 uppercase">{format(event.date, "MMM")}</span>
                                                <span className="text-xl font-bold text-white">{format(event.date, "dd")}</span>
                                            </div>
                                            <div>
                                                <h3 className="text-lg font-bold text-slate-900 group-hover:text-primary transition-colors">&quot;{event.name}&quot;</h3>
                                                <div className="flex items-center gap-3 text-sm text-slate-500 mt-1">
                                                    <span className="flex items-center gap-1.5"><Clock className="h-3 w-3" /> {format(event.date, "p")}</span>
                                                    <span className="flex items-center gap-1.5"><Badge variant="outline" className="text-[10px] border-slate-700">{event.type}</Badge></span>
                                                </div>
                                            </div>
                                        </div>
                                        <ChevronRight className="h-5 w-5 text-slate-600 group-hover:text-white transition-all transform group-hover:translate-x-1" />
                                    </div>
                                    <div className="flex gap-2">
                                        <span className="text-xs px-2 py-1 bg-slate-800 rounded text-slate-400">4 Segments</span>
                                        <span className="text-xs px-2 py-1 bg-slate-800 rounded text-slate-400">Team Ready</span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Sidebar: Roster Status & Song of the Week */}
                <div className="space-y-6">
                    <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 backdrop-blur-md">
                        <h3 className="text-lg font-bold text-white mb-4">Volunteer Roster</h3>
                        <div className="space-y-4">
                            {[
                                { role: "Worship Leader", name: "Sarah J.", status: "Confirmed" },
                                { role: "PA / Sound", name: "David M.", status: "Pending" },
                                { role: "Media / Projection", name: "Alex K.", status: "Confirmed" },
                            ].map((person, i) => (
                                <div key={i} className="flex items-center justify-between p-3 bg-slate-950/50 rounded-xl border border-slate-800/50">
                                    <div>
                                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{person.role}</p>
                                        <p className="text-sm font-medium text-slate-200">{person.name}</p>
                                    </div>
                                    <Badge variant={person.status === "Confirmed" ? "success" : "warning"} className="text-[9px]">
                                        {person.status}
                                    </Badge>
                                </div>
                            ))}
                        </div>
                        <button className="w-full mt-6 py-2.5 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-xl transition-all uppercase tracking-widest">
                            Manage Schedules
                        </button>
                    </div>

                    <div className="bg-gradient-to-br from-indigo-900/40 to-slate-900/80 border border-indigo-500/20 rounded-2xl p-6 relative overflow-hidden group">
                        <div className="absolute -bottom-4 -right-4 opacity-5 group-hover:opacity-10 transition-opacity transform group-hover:rotate-12">
                            <Music className="h-32 w-32 text-white" />
                        </div>
                        <h3 className="text-lg font-bold text-white mb-2">Song of the Week</h3>
                        <p className="text-indigo-200 text-xs mb-4">&quot;Gratitude&quot; - Brandon Lake</p>
                        <div className="flex items-center gap-4">
                            <div className="h-10 w-10 bg-indigo-500/20 border border-indigo-500/30 rounded-full flex items-center justify-center text-indigo-400 group-hover:bg-indigo-500 group-hover:text-white transition-all cursor-pointer">
                                <PlayCircle className="h-5 w-5" />
                            </div>
                            <div className="text-[10px] text-indigo-300 font-bold tracking-widest uppercase">
                                Key: Bm | Tempo: 78 BPM
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
