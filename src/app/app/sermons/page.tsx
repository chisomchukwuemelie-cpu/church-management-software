"use client";

import { useEffect, useState } from "react";
import { getMediaLibrary, getSeriesList } from "@/app/actions/media";
import { PlayCircle, Clock, Calendar, Search, Filter } from "lucide-react";
import { format } from "date-fns";
import Link from "next/link";
import { toast } from "sonner";

export default function SermonsPage() {
    const [sermons, setSermons] = useState<any[]>([]);
    const [featured, setFeatured] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadMedia();
    }, []);

    const loadMedia = async () => {
        const data = await getMediaLibrary({ limit: 10 });
        if (data && data.length > 0) {
            setFeatured(data[0]); // Latest is featured
            setSermons(data.slice(1));
        }
        setLoading(false);
    };

    return (
        <div className="pb-32 space-y-8 animate-in fade-in duration-700">
            {/* Header */}
            <div className="pt-8 px-6">
                <h1 className="text-2xl font-bold text-white mb-2">Sermons</h1>
                <p className="text-slate-400 text-sm">Watch past services and series.</p>
            </div>

            {/* Featured Hero */}
            {featured ? (
                <div className="px-6">
                    <div className="relative aspect-video rounded-3xl overflow-hidden shadow-2xl shadow-indigo-900/40 group cursor-pointer border border-white/10">
                        {/* Thumbnail Fallback */}
                        <div
                            className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                            style={{ backgroundImage: featured.thumbnail ? `url(${featured.thumbnail})` : `url('https://images.unsplash.com/photo-1438232992991-995b7058bbb3?q=80&w=800&auto=format&fit=crop')` }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#020617] via-[#020617]/40 to-transparent" />

                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                            <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center pl-1 border border-white/30 shadow-xl">
                                <PlayCircle className="w-8 h-8 text-white fill-current" />
                            </div>
                        </div>

                        <div className="absolute bottom-0 left-0 right-0 p-6">
                            <div className="flex items-center gap-2 mb-2">
                                <span className="px-2 py-0.5 bg-red-600 text-white text-[10px] font-bold uppercase tracking-wider rounded-md">New</span>
                                <span className="text-xs text-slate-300 flex items-center gap-1">
                                    <Clock className="w-3 h-3" /> 45m
                                </span>
                            </div>
                            <h2 className="text-xl font-bold text-white leading-tight mb-1">{featured.title}</h2>
                            <p className="text-sm text-slate-300 line-clamp-1">{featured.preacher || "Pastor John Doe"}</p>
                        </div>
                    </div>
                </div>
            ) : (
                !loading && <div className="px-6 py-10 text-center text-slate-500">No sermons found.</div>
            )}

            {/* Recent List */}
            <div className="px-6 space-y-4">
                <div className="flex items-center justify-between">
                    <h3 className="font-bold text-white text-lg">Recent Uploads</h3>
                    <Link href="#" className="text-xs text-indigo-400 font-bold">View All</Link>
                </div>

                <div className="space-y-4">
                    {loading ? (
                        [1, 2, 3].map(i => <div key={i} className="h-24 bg-slate-900 mx-auto rounded-xl animate-pulse" />)
                    ) : (
                        sermons.map((item) => (
                            <div key={item.id} className="flex gap-4 p-3 rounded-2xl bg-slate-900/50 border border-white/5 hover:bg-slate-800/80 transition-colors cursor-pointer group">
                                <div className="relative w-28 aspect-video bg-slate-800 rounded-xl overflow-hidden shrink-0">
                                    <div
                                        className="absolute inset-0 bg-cover bg-center group-hover:scale-110 transition-transform duration-500"
                                        style={{ backgroundImage: item.thumbnail ? `url(${item.thumbnail})` : `url('https://images.unsplash.com/photo-1447619297994-b829af47b8de?q=80&w=300&auto=format&fit=crop')` }}
                                    />
                                    <div className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/40 transition-colors">
                                        <PlayCircle className="w-8 h-8 text-white/80 group-hover:text-white group-hover:scale-110 transition-all" />
                                    </div>
                                </div>
                                <div className="flex-1 py-1 min-w-0">
                                    <h4 className="font-bold text-slate-200 text-sm line-clamp-2 leading-snug mb-1 group-hover:text-indigo-400 transition-colors">{item.title}</h4>
                                    <p className="text-xs text-slate-500 mb-2 truncate">{item.preacher || "Sunday Service"}</p>
                                    <div className="flex items-center gap-3 text-[10px] text-slate-600">
                                        <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {format(new Date(item.date), "MMM d")}</span>
                                        {item.series && <span className="bg-slate-800 px-1.5 py-0.5 rounded text-slate-400">{item.series}</span>}
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}
