"use client";

import { useEffect, useState } from "react";
import { getMediaLibrary, getSeriesList } from "@/app/actions/media";
import { getMemberProfile } from "@/app/actions/member-portal";
import { PlayCircle, Clock, Calendar, Search, Filter, X, Loader2, Edit3, Sparkles } from "lucide-react";
import { format } from "date-fns";
import Link from "next/link";
import { toast } from "sonner";
import { HubErrorBoundary } from "@/components/hub/HubErrorBoundary";
import SermonNotesPanel from "@/components/hub/SermonNotesPanel";

export default function SermonsPage() {
    const [sermons, setSermons] = useState<any[]>([]);
    const [featured, setFeatured] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [selectedVideo, setSelectedVideo] = useState<any>(null);
    const [member, setMember] = useState<any>(null);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        const [mediaData, profileRes] = await Promise.all([
            getMediaLibrary({ limit: 12 }),
            getMemberProfile()
        ]);

        if (mediaData && mediaData.length > 0) {
            setFeatured(mediaData[0]);
            setSermons(mediaData.slice(1));
        }

        if (profileRes.success) {
            setMember(profileRes.data);
        }

        setLoading(false);
    };

    const getYoutubeId = (url: string) => {
        const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
        const match = url?.match(regExp);
        return (match && match[2].length === 11) ? match[2] : null;
    };

    return (
        <HubErrorBoundary>
            <div className="pb-32 space-y-8 animate-in fade-in duration-700">
                {/* Header */}
                <div className="pt-8 px-6">
                    <h1 className="text-2xl font-bold text-white mb-2 font-serif">Sermons</h1>
                    <p className="text-slate-400 text-sm">Watch past services and series.</p>
                </div>

                {/* Featured Hero */}
                {featured ? (
                    <div className="px-6">
                        <div
                            onClick={() => setSelectedVideo(featured)}
                            className="relative aspect-video rounded-3xl overflow-hidden shadow-2xl shadow-indigo-900/40 group cursor-pointer border border-white/10"
                        >
                            <div
                                className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                                style={{ backgroundImage: featured.thumbnail ? `url(${featured.thumbnail})` : `url('https://images.unsplash.com/photo-1438232992991-995b7058bbb3?q=80&w=800&auto=format&fit=crop')` }}
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#020617] via-[#020617]/40 to-transparent" />

                            <div className="absolute inset-0 flex items-center justify-center">
                                <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center pl-1 border border-white/30 shadow-xl group-hover:scale-110 transition-transform">
                                    <PlayCircle className="w-8 h-8 text-white fill-current" />
                                </div>
                            </div>

                            <div className="absolute bottom-0 left-0 right-0 p-6">
                                <div className="flex items-center gap-2 mb-2">
                                    <span className="px-2 py-0.5 bg-rose-600 text-white text-[10px] font-bold uppercase tracking-wider rounded-md">New</span>
                                    <span className="text-xs text-slate-300 flex items-center gap-1 font-medium italic">
                                        <Clock className="w-3 h-3" /> Duration: 45m
                                    </span>
                                </div>
                                <h2 className="text-2xl font-black text-white leading-tight mb-2 uppercase italic tracking-tighter">{featured.title}</h2>
                                <p className="text-sm text-indigo-400 font-black uppercase tracking-wider">{featured.preacher || "Senior Pastor"}</p>
                            </div>
                        </div>
                    </div>
                ) : (
                    loading ? (
                        <div className="px-6">
                            <div className="aspect-video bg-slate-900/50 rounded-[2.5rem] border border-white/5 animate-pulse" />
                        </div>
                    ) : <div className="px-6 py-12 text-center text-slate-500 font-black uppercase tracking-widest italic text-xs">No media legacy found <span className="text-indigo-500">.</span></div>
                )}

                {/* Recent List */}
                <div className="px-6 space-y-6">
                    <div className="flex items-center justify-between border-b border-white/5 pb-4">
                        <h3 className="font-black text-white text-xs uppercase tracking-[0.2em]">Visual Documents</h3>
                        <Link href="/app/sermons" className="text-[10px] text-indigo-400 font-black uppercase tracking-widest hover:text-white transition-colors italic">Archive .</Link>
                    </div>

                    <div className="grid gap-4">
                        {loading ? (
                            [1, 2, 3].map(i => (
                                <div key={i} className="flex gap-4 p-4 rounded-3xl bg-slate-900/40 border border-white/5 animate-pulse">
                                    <div className="w-32 aspect-video bg-slate-800 rounded-2xl shrink-0" />
                                    <div className="flex-1 space-y-2 py-2">
                                        <div className="h-4 bg-slate-800 rounded w-3/4" />
                                        <div className="h-3 bg-slate-800 rounded w-1/2" />
                                    </div>
                                </div>
                            ))
                        ) : (
                            sermons.map((item) => (
                                <div
                                    key={item.id}
                                    onClick={() => setSelectedVideo(item)}
                                    className="flex gap-5 p-4 rounded-[2rem] bg-slate-900/40 border border-white/5 hover:bg-slate-800/60 hover:border-white/10 transition-all cursor-pointer group active:scale-[0.98] shadow-lg"
                                >
                                    <div className="relative w-32 aspect-video bg-slate-800 rounded-2xl overflow-hidden shrink-0 shadow-xl">
                                        <div
                                            className="absolute inset-0 bg-cover bg-center group-hover:scale-110 transition-transform duration-700"
                                            style={{ backgroundImage: item.thumbnail ? `url(${item.thumbnail})` : `url('https://images.unsplash.com/photo-1447619297994-b829af47b8de?q=80&w=300&auto=format&fit=crop')` }}
                                        />
                                        <div className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/40 transition-all">
                                            <div className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center border border-white/30 group-hover:scale-110 transition-transform">
                                                <PlayCircle className="w-5 h-5 text-white" />
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex-1 py-1 min-w-0 flex flex-col justify-center">
                                        <h4 className="font-black text-white text-sm line-clamp-2 leading-tight mb-2 group-hover:text-indigo-400 transition-colors uppercase italic tracking-tighter">{item.title}</h4>
                                        <div className="flex items-center gap-3 text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                                            <span className="flex items-center gap-1.5"><Calendar className="w-3 h-3 text-indigo-500" /> {format(new Date(item.date), "MMM d")}</span>
                                            {item.series && <span className="text-indigo-500/80 italic">{item.series}</span>}
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Video Player Modal */}
                {selectedVideo && (
                    <div className="fixed inset-0 z-[100] bg-[#020617]/98 backdrop-blur-3xl animate-in fade-in duration-500 overflow-y-auto">
                        <div className="w-full max-w-lg mx-auto min-h-screen flex flex-col p-6 pb-32">
                            <div className="flex justify-between items-center mb-8">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-indigo-500 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-900/40">
                                        <PlayCircle className="w-6 h-6 text-white" />
                                    </div>
                                    <div>
                                        <span className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em]">Broadcasting &apos; Live</span>
                                        <p className="text-[10px] font-black text-slate-600 uppercase tracking-[0.2em] -mt-1 leading-none">Intelligence Layer Active</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setSelectedVideo(null)}
                                    className="p-4 bg-white/5 rounded-2xl text-slate-400 hover:text-white transition-all border border-white/10 active:scale-95 shadow-xl hover:bg-white/10"
                                >
                                    <X className="w-6 h-6" />
                                </button>
                            </div>

                            <div className="space-y-8">
                                {/* Video Wrapper */}
                                <div className="w-full aspect-video rounded-[3rem] overflow-hidden bg-black shadow-2xl border-4 border-white/5 relative group ring-1 ring-white/10">
                                    {getYoutubeId(selectedVideo.url) ? (
                                        <iframe
                                            src={`https://www.youtube.com/embed/${getYoutubeId(selectedVideo.url)}?autoplay=1&modestbranding=1&rel=0`}
                                            className="w-full h-full"
                                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                            allowFullScreen
                                        />
                                    ) : (
                                        <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center space-y-4">
                                            <PlayCircle className="w-20 h-20 text-slate-800" />
                                            <p className="text-slate-500 font-bold uppercase text-[10px] tracking-widest italic">Digital Stream Encryption Inactive</p>
                                        </div>
                                    )}
                                </div>

                                {/* Details Card */}
                                <div className="w-full p-8 bg-slate-900/40 backdrop-blur-3xl rounded-[3rem] border border-white/5 space-y-6 shadow-2xl">
                                    <div className="space-y-3">
                                        <div className="flex items-center gap-3">
                                            <span className="px-3 py-1 bg-indigo-500/10 text-indigo-400 text-[9px] font-black uppercase tracking-widest rounded-full border border-indigo-500/20">
                                                {selectedVideo.series || "Message"}
                                            </span>
                                            <div className="w-1 h-1 bg-slate-800 rounded-full" />
                                            <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">
                                                {format(new Date(selectedVideo.date), "MMMM d, yyyy")}
                                            </span>
                                        </div>
                                        <h2 className="text-3xl font-black text-white leading-[0.9] tracking-tighter uppercase italic">{selectedVideo.title}</h2>
                                        <p className="text-indigo-400 font-black text-xs uppercase tracking-[0.2em] italic underline decoration-indigo-500/30 underline-offset-4">{selectedVideo.preacher || "Senior Pastor"}</p>
                                    </div>

                                    <p className="text-slate-400 text-sm leading-relaxed font-medium italic border-l-2 border-indigo-500/20 pl-4 py-1">
                                        &ldquo;{selectedVideo.description || "Tune in for this life-transforming message. Open your heart to receive the word."}&rdquo;
                                    </p>
                                </div>

                                {/* Sermon Notes Integration */}
                                {member ? (
                                    <div className="animate-in slide-in-from-bottom-8 duration-1000 delay-300">
                                        <SermonNotesPanel mediaId={selectedVideo.id} memberId={member.id} />
                                    </div>
                                ) : (
                                    <div className="p-10 text-center bg-slate-900/20 rounded-[3rem] border border-dashed border-white/5">
                                        <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] italic italic items-center flex justify-center gap-2">
                                            Connect Identity to Record Insights <Sparkles className="w-3 h-3" />
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </HubErrorBoundary>
    );
}
