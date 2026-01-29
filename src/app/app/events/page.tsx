"use client";

import { useEffect, useState } from "react";
import { Calendar, MapPin, Clock, ArrowRight, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { getUpcomingEvents } from "@/app/actions/events";
import Link from "next/link";

export default function EventsPage() {
    const [events, setEvents] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadEvents();
    }, []);

    const loadEvents = async () => {
        const data = await getUpcomingEvents();
        // Fallback mock data if DB is empty for demo purposes
        if (data.length === 0) {
            setEvents([
                { id: "mock1", name: "Midweek Service", date: new Date(), location: "Main Sanctuary", type: "SERVICE" },
                { id: "mock2", name: "Youth Hangout", date: new Date(Date.now() + 86400000 * 2), location: "Teen Hall", type: "YOUTH" },
                { id: "mock3", name: "Sunday Service", date: new Date(Date.now() + 86400000 * 4), location: "Main Sanctuary", type: "SERVICE" },
            ]);
        } else {
            setEvents(data);
        }
        setLoading(false);
    };

    return (
        <div className="p-6 space-y-6 pb-24">
            <h1 className="text-2xl font-bold text-white flex items-center gap-3">
                <Calendar className="w-6 h-6 text-indigo-500" />
                Events
            </h1>

            {/* Filter */}
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                {["All", "Services", "Youth", "Special"].map((t, i) => (
                    <button
                        key={t}
                        className={`px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap ${i === 0 ? "bg-white text-slate-900" : "bg-slate-900 border border-slate-800 text-slate-400"}`}
                    >
                        {t}
                    </button>
                ))}
            </div>

            {loading ? (
                <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-slate-500" /></div>
            ) : (
                <div className="relative border-l border-slate-800 ml-3 space-y-8 py-2">
                    {events.map((event, i) => (
                        <div key={event.id} className="relative pl-8 group">
                            {/* Dot */}
                            <div className="absolute -left-[5px] top-2 w-2.5 h-2.5 rounded-full bg-slate-800 border-2 border-[#020617] group-hover:bg-indigo-500 transition-colors" />

                            <div className="bg-slate-900/50 border border-slate-800 p-4 rounded-2xl hover:bg-slate-800 transition-colors">
                                <div className="flex justify-between items-start mb-2">
                                    <div className="flex flex-col">
                                        <span className="text-xs font-bold text-indigo-400 uppercase tracking-tighter">
                                            {format(new Date(event.date), "MMM d")} • {format(new Date(event.date), "h:mm a")}
                                        </span>
                                        <h3 className="font-bold text-white text-lg">{event.name || event.title}</h3>
                                    </div>
                                    <div className="p-2 bg-slate-950 rounded-lg">
                                        <Calendar className="w-5 h-5 text-slate-600" />
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 text-sm text-slate-400 mb-4">
                                    <MapPin className="w-4 h-4" />
                                    {event.location || "TBA"}
                                </div>

                                <Link href="/app/events/register" className="block w-full text-center py-2 bg-white/5 hover:bg-white/10 rounded-xl text-xs font-bold text-white transition-colors">
                                    Add to Calendar
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
