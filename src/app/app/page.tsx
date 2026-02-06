"use client";

import { useEffect, useState } from "react";
import { getTodaysDevotional, getAppBanners, getLiveStatus } from "@/app/actions/content";
import {
    Bell,
    Calendar,
    PlayCircle,
    ChevronRight,
    Heart,
    Sun,
    ExternalLink,
    BookOpen,
    Quote,
    LayoutDashboard
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function MemberAppHome() {
    const [devotional, setDevotional] = useState<any>(null);
    const [banners, setBanners] = useState<any[]>([]);
    const [liveStatus, setLiveStatus] = useState<any>({ isLive: false });
    const [greeting, setGreeting] = useState("Good Morning");

    useEffect(() => {
        loadContent();
        const hour = new Date().getHours();
        if (hour < 12) setGreeting("Good Morning");
        else if (hour < 18) setGreeting("Good Afternoon");
        else setGreeting("Good Evening");
    }, []);

    const loadContent = async () => {
        const [dev, ban, live] = await Promise.all([
            getTodaysDevotional(),
            getAppBanners(),
            getLiveStatus()
        ]);

        setDevotional(dev || {
            title: "Walking in Faith",
            scripture: "Hebrews 11:1",
            content: "Faith is the substance of things hoped for..."
        });
        setBanners(ban);
        setLiveStatus(live);
    };

    const stories = [
        { id: 1, type: "LIVE", title: "Sunday Live", color: "from-rose-500 to-orange-500", icon: PlayCircle, href: "/app/sermons" },
        { id: 2, type: "DEVOTIONAL", title: "Daily Word", color: "from-indigo-500 to-blue-500", icon: Sun, href: "/app/bible" },
        { id: 3, type: "EVENT", title: "Concert", color: "from-emerald-500 to-teal-500", icon: Calendar, href: "/app/events" },
        { id: 4, type: "GIVE", title: "Offering", color: "from-purple-500 to-pink-500", icon: Heart, href: "/app/give" },
    ];

    return (
        <div className="space-y-8 pb-32">
            {/* Header */}
            <div className="pt-8 px-6 flex items-center justify-between animate-in fade-in slide-in-from-top-4 duration-700">
                <Link href="/app/profile" className="flex items-center gap-4 group">
                    <div className="relative">
                        <div className="w-12 h-12 rounded-full bg-slate-800 border-2 border-slate-700 overflow-hidden group-hover:border-indigo-500 transition-colors shadow-lg shadow-indigo-500/10">
                            {/* Placeholder Avatar */}
                            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-indigo-600 to-violet-700 text-white font-bold text-lg">JD</div>
                        </div>
                        <div className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full border-2 border-[#020617]" />
                    </div>
                    <div>
                        <p className="text-slate-400 text-xs font-medium uppercase tracking-wider mb-0.5">{greeting}</p>
                        <h1 className="text-xl font-bold text-white group-hover:text-indigo-400 transition-colors">John Doe</h1>
                    </div>
                </Link>
                <div className="flex items-center gap-3">
                    <Link href="/admin" className="p-3 bg-slate-800/50 backdrop-blur-md rounded-full text-slate-300 hover:text-indigo-400 hover:bg-slate-700 transition-all border border-white/5 shadow-lg" title="Admin Dashboard">
                        <LayoutDashboard className="w-5 h-5" />
                    </Link>
                    <Link href="/app/communications" className="p-3 bg-slate-800/50 backdrop-blur-md rounded-full text-slate-300 hover:text-white hover:bg-slate-700 transition-all relative border border-white/5 shadow-lg">
                        <Bell className="w-5 h-5" />
                        <span className="absolute top-2.5 right-3 w-2 h-2 bg-rose-500 rounded-full border border-slate-800 animate-pulse" />
                    </Link>
                </div>
            </div>

            {/* Stories Ring */}
            <div className="px-6 overflow-x-auto scrollbar-hide py-2 flex gap-6 relative z-20">
                {stories.map((story) => (
                    <Link key={story.id} href={story.href} className="flex flex-col items-center gap-2 cursor-pointer group min-w-[70px]">
                        <div className={`w-16 h-16 rounded-full p-[2px] bg-gradient-to-tr ${story.color} group-hover:scale-110 transition-transform duration-300 shadow-lg shadow-black/50`}>
                            <div className="w-full h-full rounded-full bg-[#020617] p-[2px] flex items-center justify-center relative overflow-hidden">
                                <div className={`absolute inset-0 bg-gradient-to-tr ${story.color} opacity-20 group-hover:opacity-30 transition-opacity`} />
                                <story.icon className="w-6 h-6 text-white relative z-10 drop-shadow-md" />
                            </div>
                        </div>
                        <span className="text-[10px] font-bold text-slate-400 group-hover:text-white transition-colors uppercase tracking-tight">{story.title}</span>
                    </Link>
                ))}
            </div>

            {/* Live Banner (Priority) */}
            {liveStatus.isLive && (
                <div className="px-6 mb-4 animate-pulse">
                    <Link href="/app/sermons" className="block w-full bg-rose-600 rounded-2xl p-4 flex items-center justify-between shadow-lg shadow-rose-900/40">
                        <div className="flex items-center gap-3">
                            <div className="w-2 h-2 bg-white rounded-full animate-ping" />
                            <span className="font-bold text-white tracking-widest uppercase text-xs">Live Now</span>
                        </div>
                        <div className="text-white font-bold text-sm flex items-center gap-2">
                            Watch Service <PlayCircle className="w-5 h-5" />
                        </div>
                    </Link>
                </div>
            )}

            {/* Featured Cards (Dynamic Banners) */}
            <div className="px-6 relative z-20 grid grid-cols-1 md:grid-cols-2 gap-6">
                {banners.length > 0 ? (
                    banners.map((banner) => (
                        <div key={banner.id} className="block relative w-full aspect-[2/1] rounded-[2rem] overflow-hidden group cursor-pointer shadow-2xl shadow-indigo-900/30 border border-white/5">
                            {/* Generic Gradient Background since we lack Image Field */}
                            <div className="absolute inset-0 bg-gradient-to-r from-violet-600 to-indigo-600" />
                            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-20" />

                            <div className="absolute inset-0 flex flex-col justify-end p-6">
                                <span className="px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-[10px] font-bold text-white uppercase tracking-wider w-fit mb-2">
                                    Featured
                                </span>
                                <h2 className="text-2xl font-bold text-white leading-tight">{banner.title}</h2>
                                <p className="text-indigo-100 text-xs mt-1 line-clamp-2">{banner.content}</p>
                            </div>
                        </div>
                    ))
                ) : (
                    <Link href="/app/events/register" className="block relative w-full aspect-[4/3] rounded-[2rem] overflow-hidden group cursor-pointer shadow-2xl shadow-indigo-900/30 border border-white/5">
                        {/* Fallback Static Card */}
                        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1519750783826-e2420f4d687f?q=80&w=600&auto=format&fit=crop')] bg-cover bg-center transition-transform duration-1000 group-hover:scale-110" />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#020617] via-[#020617]/40 to-transparent opacity-90" />
                        <div className="absolute inset-0 flex flex-col justify-between p-8">
                            <div className="flex justify-between items-start">
                                <span className="px-3 py-1 bg-white/10 backdrop-blur-md rounded-full text-[10px] font-bold text-white uppercase tracking-wider border border-white/10 shadow-lg">Featured</span>
                                <div className="w-10 h-10 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/10 group-hover:bg-white/20 transition-colors shadow-lg"><ExternalLink className="w-5 h-5 text-white" /></div>
                            </div>
                            <div>
                                <h2 className="text-3xl font-bold text-white mb-3 leading-tight drop-shadow-lg">Kingdom Builders <br /> Conference</h2>
                                <p className="text-slate-200 text-sm mb-4 line-clamp-2 font-medium">Join us this weekend for an empowering time of worship and word.</p>
                                <div className="flex items-center gap-2 text-white font-bold text-sm group-hover:gap-3 transition-all">Register Now <ChevronRight className="w-4 h-4" /></div>
                            </div>
                        </div>
                    </Link>
                )}
            </div>

            {/* Quick Actions Grid */}
            <div className="px-6 grid grid-cols-2 md:grid-cols-4 gap-4 relative z-20">
                <Link href="/app/bible" className="p-6 bg-slate-900/40 backdrop-blur-md border border-white/5 rounded-[2rem] hover:bg-slate-800/60 transition-all cursor-pointer group hover:scale-[1.02] hover:shadow-xl hover:shadow-emerald-900/10">
                    <div className="w-12 h-12 bg-gradient-to-br from-emerald-500/20 to-teal-500/20 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform border border-emerald-500/10">
                        <BookOpen className="w-6 h-6 text-emerald-400 drop-shadow-md" />
                    </div>
                    <h3 className="font-bold text-white text-lg">Bible</h3>
                    <p className="text-xs text-slate-500 mt-1 font-medium">Daily Reading Plan</p>
                </Link>
                <Link href="/app/prayer" className="p-6 bg-slate-900/40 backdrop-blur-md border border-white/5 rounded-[2rem] hover:bg-slate-800/60 transition-all cursor-pointer group hover:scale-[1.02] hover:shadow-xl hover:shadow-orange-900/10">
                    <div className="w-12 h-12 bg-gradient-to-br from-orange-500/20 to-amber-500/20 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform border border-orange-500/10">
                        <Heart className="w-6 h-6 text-orange-400 drop-shadow-md" />
                    </div>
                    <h3 className="font-bold text-white text-lg">Prayer</h3>
                    <p className="text-xs text-slate-500 mt-1 font-medium">Submit Request</p>
                </Link>
            </div>

            {/* Today's Word */}
            <div className="px-6 relative z-20">
                <Link href="/app/bible" className="block p-8 bg-gradient-to-br from-slate-900 to-[#0f172a] rounded-[2.5rem] border border-white/5 relative overflow-hidden active:scale-[0.98] transition-all hover:border-indigo-500/30 group shadow-2xl">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-3xl group-hover:bg-indigo-500/10 transition-colors" />
                    <Quote className="absolute top-6 right-6 w-12 h-12 text-white/5 rotate-12 group-hover:text-indigo-500/20 transition-colors" />

                    <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                        <Sun className="w-3 h-3" />
                        Verse of the Day
                    </h3>
                    <p className="text-xl font-serif text-white leading-relaxed italic mb-6 relative z-10 text-pretty">
                        "{devotional?.scripture || "Faith is the substance of things hoped for, the evidence of things not seen."}"
                    </p>
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-1 bg-indigo-500 rounded-full group-hover:w-12 transition-all" />
                        <span className="text-sm text-slate-400 font-bold group-hover:text-white transition-colors">Hebrews 11:1</span>
                    </div>
                </Link>
            </div>
        </div>
    );
}
