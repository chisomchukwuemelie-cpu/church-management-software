"use client";

import { useEffect, useState, useTransition } from "react";
import { getUpcomingEvents, requestEvent, registerForEvent } from "@/app/actions/events";
import { MapPin, Clock, ArrowRight, CheckCircle2, Share2, Loader2, Ticket } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";

export default function EventsPage() {
    const [events, setEvents] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState("ALL");
    const [pendingReg, startTransition] = useTransition();

    useEffect(() => {
        loadEvents();
    }, []);

    const loadEvents = async () => {
        const data = await getUpcomingEvents();
        setEvents(data);
        setLoading(false);
    };

    const handleRegister = (eventId: string, eventName: string) => {
        startTransition(async () => {
            const res = await registerForEvent(eventId);
            if (res.success) {
                toast.success(`Registered for ${eventName}`, {
                    description: "We've saved your spot!",
                    icon: <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                });
                loadEvents(); // Refresh state
            } else {
                toast.error(res.error || "Failed to register");
            }
        });
    };

    const filters = ["ALL", "SUNDAY", "MIDWEEK", "SPECIAL"];

    const filteredEvents = filter === "ALL"
        ? events
        : events.filter(e => e.type === filter);

    return (
        <div className="pb-32 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Header */}
            <div className="pt-8 px-6">
                <h1 className="text-2xl font-bold text-white mb-2">Events</h1>
                <p className="text-slate-400 text-sm">Join us for worship and fellowship.</p>
            </div>

            {/* Filters */}
            <div className="px-6 overflow-x-auto scrollbar-hide">
                <div className="flex gap-2">
                    {filters.map(f => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all border ${filter === f
                                ? "bg-white text-slate-900 border-white"
                                : "bg-slate-900/50 text-slate-400 border-white/10 hover:border-white/30"
                                }`}
                        >
                            {f}
                        </button>
                    ))}
                </div>
            </div>

            {/* Events List */}
            <div className="px-6 space-y-4">
                {loading ? (
                    <div className="space-y-4">
                        {[1, 2, 3].map(i => <div key={i} className="h-40 bg-slate-900 rounded-3xl animate-pulse" />)}
                    </div>
                ) : filteredEvents.length === 0 ? (
                    <div className="text-center py-10 text-slate-500 text-sm">No upcoming events found.</div>
                ) : (
                    filteredEvents.map((event) => (
                        <div key={event.id} className="relative group">
                            {/* Ticket Shape Background */}
                            <div className="absolute inset-0 bg-slate-800 rounded-3xl transform group-hover:scale-[1.02] transition-transform duration-300" />
                            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-4 h-8 bg-[#020617] rounded-r-full" />
                            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-8 bg-[#020617] rounded-l-full" />

                            {/* Content */}
                            <div className="relative p-6 flex gap-6 items-center">
                                {/* Date Badge */}
                                <div className="flex flex-col items-center justify-center w-16 h-16 bg-white/5 rounded-2xl border border-white/10 shrink-0">
                                    <span className="text-[10px] font-bold text-red-400 uppercase tracking-widest">{format(new Date(event.date), "MMM")}</span>
                                    <span className="text-2xl font-black text-white">{format(new Date(event.date), "d")}</span>
                                </div>

                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-start">
                                        <span className="px-2 py-0.5 rounded-md bg-indigo-500/20 text-indigo-300 text-[10px] font-bold uppercase tracking-wider mb-2 inline-block">
                                            {event.type}
                                        </span>
                                        {event.isRegistered && (
                                            <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-400 text-[10px] font-bold uppercase tracking-wider inline-flex items-center gap-1">
                                                <CheckCircle2 className="w-3 h-3" /> Going
                                            </span>
                                        )}
                                    </div>

                                    <h3 className="text-lg font-bold text-white mb-2 truncate">{event.name}</h3>

                                    <div className="space-y-1">
                                        <div className="flex items-center gap-2 text-xs text-slate-400">
                                            <Clock className="w-3.5 h-3.5" />
                                            {format(new Date(event.date), "h:mm a")}
                                        </div>
                                        {event.location && (
                                            <div className="flex items-center gap-2 text-xs text-slate-400">
                                                <MapPin className="w-3.5 h-3.5" />
                                                {event.location}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Action Footer */}
                            <div className="relative px-6 pb-4 pt-0 flex items-center justify-between gap-4">
                                <button className="p-2 text-slate-500 hover:text-white transition-colors">
                                    <Share2 className="w-5 h-5" />
                                </button>
                                {event.isRegistered ? (
                                    <button
                                        disabled
                                        className="flex-1 py-3 bg-emerald-600/20 text-emerald-400 border border-emerald-600/50 rounded-xl font-bold text-sm flex items-center justify-center gap-2"
                                    >
                                        <Ticket className="w-4 h-4" /> Ticket Saved
                                    </button>
                                ) : (
                                    <button
                                        onClick={() => handleRegister(event.id, event.name)}
                                        disabled={pendingReg}
                                        className="flex-1 py-3 bg-white text-slate-900 rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:bg-indigo-50 transition-colors disabled:opacity-50"
                                    >
                                        {pendingReg ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Register <ArrowRight className="w-4 h-4" /></>}
                                    </button>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
