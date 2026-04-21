"use client";

import { useEffect, useState } from "react";
import {
    Calendar,
    MapPin,
    ChevronRight,
    Users,
    Zap,
    Clock,
    CheckCircle2,
    Loader2,
    Ticket,
    Info,
    ArrowUpRight
} from "lucide-react";
import { getUpcomingEvents, registerForEvent } from "@/app/actions/events";
import { format } from "date-fns";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";

export default function EventsPage() {
    const [events, setEvents] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [registering, setRegistering] = useState<string | null>(null);

    const loadEvents = async () => {
        const res = await getUpcomingEvents();
        if (res.success) {
            setEvents(res.data || []);
        }
        setLoading(false);
    };

    useEffect(() => {
        loadEvents();
    }, []);

    const handleRegister = async (eventId: string, e: React.MouseEvent) => {
        e.preventDefault();
        setRegistering(eventId);
        const res = await registerForEvent(eventId);
        if (res.success) {
            toast.success("Successfully registered for event!");
            loadEvents();
        } else {
            toast.error(res.error || "Failed to register");
        }
        setRegistering(null);
    };

    return (
        <div className="flex flex-col min-h-screen bg-[#020617] text-white">
            <div className="p-6 border-b border-white/5 flex items-center justify-between sticky top-0 bg-[#020617]/80 backdrop-blur-xl z-20">
                <div className="flex items-center gap-4">
                    <Link href="/app" className="p-2 hover:bg-white/5 rounded-xl transition-all">
                        <ChevronRight className="w-6 h-6 rotate-180" />
                    </Link>
                    <h1 className="text-2xl font-black tracking-tight">EXPERIENCES</h1>
                </div>
                <div className="bg-primary/10 text-primary px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border border-primary/20">
                    Coming Up
                </div>
            </div>

            <div className="flex-1 p-6 space-y-8 pb-32 max-w-2xl mx-auto w-full">
                {/* 1. Header Hero */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-8 bg-gradient-to-br from-indigo-900/40 to-slate-900/40 rounded-[2.5rem] border border-white/5 relative overflow-hidden group shadow-2xl"
                >
                    <div className="absolute top-0 right-0 p-8">
                        <Calendar className="w-20 h-20 text-white/5 group-hover:scale-110 transition-transform duration-700" />
                    </div>
                    <div className="relative z-10 space-y-4">
                        <span className="px-3 py-1 bg-primary/20 rounded-full text-[10px] font-black text-indigo-300 uppercase tracking-widest">Growth & Community</span>
                        <h2 className="text-3xl font-black text-white italic leading-tight">Gather. Grow.<br />Celebrate.</h2>
                        <p className="text-slate-400 text-sm font-medium">Find your next step in the community through our upcoming gatherings.</p>
                    </div>
                </motion.div>

                {/* 2. Events List */}
                <div className="space-y-6">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-20 gap-4">
                            <Loader2 className="w-10 h-10 animate-spin text-primary" />
                            <p className="text-slate-500 text-xs font-black uppercase tracking-widest animate-pulse">Syncing Calendars</p>
                        </div>
                    ) : events.length > 0 ? (
                        <div className="space-y-6">
                            {events.map((event, index) => (
                                <motion.div
                                    key={event.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.1 }}
                                    className={`relative p-8 rounded-[3rem] border transition-all overflow-hidden group ${event.isRegistered
                                            ? "bg-slate-900/20 border-white/5 active:scale-[0.98]"
                                            : "bg-slate-900/40 border-white/10 hover:border-indigo-500/30 shadow-lg shadow-black/20"
                                        }`}
                                >
                                    {event.isRegistered && (
                                        <div className="absolute top-6 right-6">
                                            <div className="p-2 bg-emerald-500/10 rounded-full text-white">
                                                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                                            </div>
                                        </div>
                                    )}

                                    <div className="space-y-6 relative z-10">
                                        <div className="space-y-2">
                                            <div className="flex items-center gap-2 text-[10px] font-black text-primary uppercase tracking-widest">
                                                <Zap className="w-3 h-3" />
                                                {event.type}
                                            </div>
                                            <h3 className="text-2xl font-black text-white leading-tight pr-12 group-hover:text-indigo-400 transition-colors">
                                                {event.name}
                                            </h3>
                                        </div>

                                        <div className="grid grid-cols-1 gap-3">
                                            <div className="flex items-center gap-3 text-slate-400">
                                                <Clock className="w-4 h-4 text-slate-500" />
                                                <span className="text-sm font-medium">
                                                    {format(new Date(event.date), "EEEE, MMM d")} @ {format(new Date(event.date), "p")}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-3 text-slate-400">
                                                <MapPin className="w-4 h-4 text-slate-500" />
                                                <span className="text-sm font-medium truncate">{event.location || "Main Sanctuary"}</span>
                                            </div>
                                        </div>

                                        <p className="text-slate-500 text-sm font-medium line-clamp-2 italic leading-relaxed">
                                            {event.description || "Join us for this transformative experience as we gather together as one community."}
                                        </p>

                                        {event.isRegistered ? (
                                            <div className="flex items-center justify-between p-4 bg-emerald-500/5 rounded-2xl border border-emerald-500/10 text-white">
                                                <div className="flex items-center gap-3">
                                                    <Ticket className="w-5 h-5 text-emerald-500" />
                                                    <p className="text-xs font-black text-emerald-400 uppercase tracking-widest">You're RSVP'd!</p>
                                                </div>
                                                <ArrowUpRight className="w-4 h-4 text-emerald-500" />
                                            </div>
                                        ) : (
                                            <button
                                                disabled={registering === event.id}
                                                onClick={(e) => handleRegister(event.id, e)}
                                                className="w-full py-4 bg-primary hover:bg-primary/90 text-primary-foreground rounded-2xl font-black text-sm flex items-center justify-center gap-3 transition-all active:scale-95 shadow-xl shadow-indigo-600/20"
                                            >
                                                {registering === event.id ? (
                                                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                                                ) : (
                                                    <>
                                                        RSVP TO EXPERIENCE
                                                        <ArrowUpRight className="w-4 h-4" />
                                                    </>
                                                )}
                                            </button>
                                        )}
                                    </div>

                                    {/* Background decorative element */}
                                    <div className="absolute -bottom-12 -right-12 w-32 h-32 bg-primary/5 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-1000 text-primary-foreground" />
                                </motion.div>
                            ))}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-32 text-center space-y-6">
                            <div className="w-20 h-20 bg-slate-900/60 rounded-[2.5rem] flex items-center justify-center border border-white/5">
                                <Info className="w-8 h-8 text-slate-700" />
                            </div>
                            <div>
                                <h3 className="text-xl font-black text-white italic">Quiet Horizon</h3>
                                <p className="text-slate-400 text-sm mt-2 max-w-[200px] mx-auto">No upcoming public events scheduled. Check back soon for new experiences.</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
