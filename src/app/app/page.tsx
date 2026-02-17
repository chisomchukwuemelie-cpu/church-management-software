"use client";

import { useEffect, useState } from "react";
import { getMemberDashboardData } from "@/app/actions/member-portal";
import {
    Heart,
    BookOpen,
    Calendar,
    ChevronRight,
    Zap,
    Users,
    Activity,
    Compass
} from "lucide-react";
import Link from "next/link";
import { PersonalizedHeader } from "@/components/app/PersonalizedHeader";
import { MembershipCardWidget } from "@/components/app/MembershipCardWidget";
import { ServiceModeBanner } from "@/components/app/ServiceModeBanner";

export default function MemberAppHome() {
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        const res = await getMemberDashboardData();
        setData(res);
        setLoading(false);
    };

    if (loading) return (
        <div className="flex items-center justify-center min-h-[60vh]">
            <div className="w-10 h-10 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
        </div>
    );

    const quickActions = [
        { id: "bible", title: "Daily Bible", href: "/app/bible", icon: BookOpen, color: "from-emerald-500 to-teal-500" },
        { id: "community", title: "Community", href: "/app/community", icon: Users, color: "from-indigo-500 to-blue-500" },
        { id: "give", title: "Give Now", href: "/app/give", icon: Heart, color: "from-rose-500 to-orange-500" },
        { id: "events", title: "Next Event", href: "/app/events", icon: Calendar, color: "from-amber-500 to-orange-500" },
    ];

    return (
        <div className="space-y-10 pb-32 animate-in fade-in duration-1000">
            {/* 1. Personalized Header */}
            <PersonalizedHeader member={data?.member} />

            {/* 2. Service Mode (Dynamic) */}
            {data?.isLive && <ServiceModeBanner event={data.liveEvent} />}

            {/* 3. Advanced Digital ID Card */}
            <div className="px-6">
                {data?.member && (
                    <MembershipCardWidget member={data.member} />
                )}
            </div>

            {/* 4. Impact / Quick Insight Section */}
            <div className="px-6">
                <div className="bg-slate-900/50 backdrop-blur-3xl border border-white/5 rounded-[2.5rem] p-6 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-emerald-500/10 rounded-2xl flex items-center justify-center border border-emerald-500/20">
                            <Activity className="w-6 h-6 text-emerald-400" />
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Global Impact</p>
                            <h4 className="text-white font-black text-lg">12K Souls Reached</h4>
                        </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-slate-700" />
                </div>
            </div>

            {/* 5. Modern Grid Actions */}
            <div className="px-6 grid grid-cols-2 gap-4">
                {quickActions.map((action) => (
                    <Link
                        key={action.id}
                        href={action.href}
                        className="relative p-6 bg-slate-900/40 backdrop-blur-xl border border-white/5 rounded-[2rem] group hover:bg-slate-800/60 transition-all overflow-hidden active:scale-95"
                    >
                        {/* Action Backdrop Glow */}
                        <div className={`absolute -top-12 -right-12 w-24 h-24 bg-gradient-to-br ${action.color} opacity-0 group-hover:opacity-10 rounded-full blur-2xl transition-opacity`} />

                        <div className={`w-12 h-12 bg-gradient-to-br ${action.color} rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-lg shadow-black/20`}>
                            <action.icon className="w-6 h-6 text-white" />
                        </div>
                        <h3 className="font-black text-white text-lg tracking-tight">{action.title}</h3>
                        <p className="text-[10px] text-slate-500 mt-1 font-bold uppercase tracking-wider">Access Now</p>
                    </Link>
                ))}
            </div>

            {/* 6. Today's Devotional / Featured */}
            <div className="px-6">
                <Link
                    href="/app/bible"
                    className="block relative p-8 bg-gradient-to-br from-indigo-900/40 to-slate-900/40 backdrop-blur-3xl rounded-[2.5rem] border border-white/5 group hover:border-indigo-500/30 transition-all active:scale-[0.98]"
                >
                    <div className="absolute top-8 right-8 w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center border border-white/5 group-hover:rotate-12 transition-transform">
                        <Compass className="w-6 h-6 text-indigo-400" />
                    </div>

                    <span className="px-3 py-1 bg-indigo-500/20 rounded-full text-[10px] font-black text-indigo-300 uppercase tracking-[0.2em] mb-4 inline-block">Daily Word</span>

                    <div className="space-y-4">
                        <h2 className="text-2xl font-black text-white leading-tight">
                            {data?.devotional?.title || "Strength for the Journey"}
                        </h2>
                        <p className="text-slate-400 text-sm font-medium leading-relaxed italic line-clamp-3">
                            "{data?.devotional?.content || "For I know the plans I have for you, declares the Lord, plans to prosper you and not to harm you, plans to give you hope and a future."}"
                        </p>
                        <div className="flex items-center gap-2">
                            <div className="w-6 h-0.5 bg-indigo-500 rounded-full" />
                            <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">
                                {data?.devotional?.scripture || "Jeremiah 29:11"}
                            </span>
                        </div>
                    </div>
                </Link>
            </div>
        </div>
    );
}
