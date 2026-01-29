"use client";

import { useEffect, useState } from "react";
import { getMedia } from "@/app/actions/media";
import { PlayCircle, Video, Calendar, Search, Loader2 } from "lucide-react";
import { format } from "date-fns";

export default function SermonsPage() {
    const [media, setMedia] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getMedia().then(data => {
            setMedia(data);
            setLoading(false);
        });
    }, []);

    // Helper (duplicate from MediaCard, should actully be utility but inline for speed)
    const getThumbnail = (item: any) => {
        if (item.thumbnail) return item.thumbnail;
        if (item.url.includes("youtube.com") || item.url.includes("youtu.be")) {
            const videoId = item.url.split("v=")[1]?.split("&")[0] || item.url.split("/").pop();
            return `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`;
        }
        return null;
    };

    return (
        <div className="p-6 space-y-6">
            <h1 className="text-2xl font-bold text-white flex items-center gap-3">
                <PlayCircle className="w-6 h-6 text-rose-500" />
                Sermons & Media
            </h1>

            {/* Search Bar */}
            <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                <input
                    placeholder="Search titles or preachers..."
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl py-3 pl-12 pr-4 text-white focus:outline-none focus:border-indigo-500"
                />
            </div>

            {loading ? (
                <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-slate-500" /></div>
            ) : (
                <div className="space-y-4">
                    {media.map(item => (
                        <a
                            key={item.id}
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="bg-slate-900/50 border border-slate-800 rounded-xl overflow-hidden flex gap-4 p-3 hover:bg-slate-800 transition-colors group"
                        >
                            <div className="w-24 h-24 bg-slate-950 rounded-lg flex-shrink-0 relative overflow-hidden">
                                {getThumbnail(item) ? (
                                    <img src={getThumbnail(item)} alt={item.title} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center">
                                        <Video className="w-8 h-8 text-slate-700" />
                                    </div>
                                )}
                                <div className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-transparent transition-colors">
                                    <PlayCircle className="w-8 h-8 text-white/80 group-hover:scale-110 transition-transform" />
                                </div>
                            </div>
                            <div className="flex flex-col justify-center min-w-0">
                                <span className="text-[10px] uppercase font-bold text-indigo-400 tracking-wider mb-1">{item.type}</span>
                                <h3 className="text-white font-bold leading-tight line-clamp-2 mb-1">{item.title}</h3>
                                <div className="text-xs text-slate-500 flex items-center gap-2">
                                    <span>{item.preacher || "Unknown Speaker"}</span>
                                    <span>•</span>
                                    <span>{format(new Date(item.date), "MMM d")}</span>
                                </div>
                            </div>
                        </a>
                    ))}
                </div>
            )}
        </div>
    );
}
