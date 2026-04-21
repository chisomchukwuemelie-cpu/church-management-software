"use client";

import { motion } from "framer-motion";
import { Calendar, Users, MapPin, ArrowRight } from "lucide-react";
import { format } from "date-fns";

export default function NextEventHero({ event }: { event: any }) {
    if (!event) return null;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative overflow-hidden bg-slate-900/40 backdrop-blur-3xl border border-white/5 rounded-[3rem] p-10 lg:p-14 group"
        >
            <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-primary/10 rounded-full blur-[100px] -mr-32 -mt-32 group-hover:bg-indigo-600/20 transition-all duration-1000 text-primary-foreground" />

            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-10 relative z-10">
                <div className="space-y-6 max-w-2xl">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary-foreground">
                        <div className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse shadow-[0_0_8px_rgba(129,140,248,0.8)] text-primary-foreground" />
                        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">Upcoming Live Gathering</span>
                    </div>

                    <h2 className="text-4xl lg:text-6xl font-black tracking-tighter italic uppercase text-white leading-[0.9]">
                        {event.name}
                    </h2>

                    <div className="flex flex-wrap gap-8">
                        <div className="flex items-center gap-3">
                            <div className="p-3 bg-white/5 rounded-xl">
                                <Calendar className="w-5 h-5 text-slate-400" />
                            </div>
                            <div>
                                <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Scheduled Date</p>
                                <p className="text-sm font-bold text-white uppercase italic">{format(new Date(event.date), "EEEE, MMM d @ h:mm a")}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="p-3 bg-white/5 rounded-xl">
                                <MapPin className="w-5 h-5 text-slate-400" />
                            </div>
                            <div>
                                <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Location Hub</p>
                                <p className="text-sm font-bold text-white uppercase italic">{event.location || "Main Sanctuary"}</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-12">
                    <div className="text-center">
                        <p className="text-4xl lg:text-6xl font-black text-white italic tracking-tighter mb-2">
                            {event.totalRegistrations || 0}
                        </p>
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">Confirmed RSVPs</p>
                    </div>
                    <button className="p-6 bg-white text-slate-950 rounded-[2rem] hover:bg-primary/90 hover:text-primary-foreground transition-all shadow-xl active:scale-95 group/btn">
                        <ArrowRight className="w-6 h-6 transform group-hover/btn:translate-x-1 transition-transform" />
                    </button>
                </div>
            </div>
        </motion.div>
    );
}
