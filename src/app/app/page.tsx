import { getMemberDashboardData } from "@/app/actions/member-portal";
import {
    Heart,
    BookOpen,
    Calendar,
    Zap,
    Users,
    Compass
} from "lucide-react";
import Link from "next/link";
import { PersonalizedHeader } from "@/components/app/PersonalizedHeader";
import { ServiceModeBanner } from "@/components/app/ServiceModeBanner";
import { MembershipCardWidget } from "@/components/app/MembershipCardWidget";
import { GrowthPath } from "@/components/app/GrowthPath";
import { PersonalImpactDashboard } from "@/components/app/PersonalImpactDashboard";
import { redirect } from "next/navigation";

export default async function MemberAppHome() {
    const res = await getMemberDashboardData();

    if (!res.success || !res.data || !res.data.member) {
        // If they shouldn't be here or data is missing, show a fallback UI instead of throwing NEXT_REDIRECT which gets caught by ErrorBoundary
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
                <div className="bg-slate-800/50 backdrop-blur-md p-8 rounded-3xl border border-white/10 max-w-md w-full">
                    <Compass className="w-16 h-16 text-primary mx-auto mb-6" />
                    <h1 className="text-2xl font-bold text-white mb-2">Member Profile Required</h1>
                    <p className="text-slate-400 mb-8">
                        You are logged in, but your account isn't linked to a Member Profile yet. If you are an admin, please ensure you have a member record linked to your email.
                    </p>
                    <Link
                        href="/admin/people"
                        className="inline-flex w-full items-center justify-center py-4 px-6 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl font-bold transition-all"
                    >
                        Go to People Directory
                    </Link>
                </div>
            </div>
        );
    }

    const data = res.data;

    const quickActions = [
        { id: "bible", title: "Daily Bible", href: "/app/bible", icon: BookOpen, color: "from-emerald-500 to-teal-500" },
        { id: "bulletin", title: "Bulletin", href: "/app/bulletin", icon: BookOpen, color: "from-sky-500 to-blue-500" },
        { id: "community", title: "Community", href: "/app/community", icon: Users, color: "from-indigo-500 to-blue-500" },
        { id: "prayer", title: "Prayer Wall", href: "/app/prayer", icon: Heart, color: "from-rose-500 to-pink-500" },
        { id: "give", title: "Give Now", href: "/app/give", icon: Heart, color: "from-rose-500 to-orange-500" },
        { id: "events", title: "Next Event", href: "/app/events", icon: Calendar, color: "from-amber-500 to-orange-500" },
        { id: "roster", title: "My Roster", href: "/app/roster", icon: Zap, color: "from-violet-500 to-purple-500" },
        { id: "volunteer", title: "Serve", href: "/app/volunteer", icon: Users, color: "from-emerald-500 to-teal-500" },
    ];

    return (
        <div className="space-y-8 pb-32 animate-in fade-in duration-1000 max-w-2xl mx-auto">
            {/* 1. Personalized Header */}
            <PersonalizedHeader member={data.member} />

            {/* 1.5 Membership Card (Competitive Feature) */}
            <div className="px-6">
                {data.member && <MembershipCardWidget member={data.member} />}
            </div>

            {/* 2. Service Mode (Dynamic) */}
            {data.isLive && <ServiceModeBanner event={data.liveEvent} />}

            {/* 3. The Growth Path */}
            <GrowthPath milestones={data.milestones || []} />

            {/* 4. Personal Impact Section */}
            <PersonalImpactDashboard stats={data.personalStats || []} />

            {/* 5. Modern Grid Actions */}
            <div className="px-6 grid grid-cols-2 gap-4">
                {quickActions.map((action) => (
                    <Link
                        key={action.id}
                        href={action.href}
                        className="relative p-6 bg-slate-900/40 backdrop-blur-xl border border-white/5 rounded-[2rem] group hover:bg-slate-800/60 transition-all overflow-hidden active:scale-95"
                    >
                        <div className={`absolute -top-12 -right-12 w-24 h-24 bg-gradient-to-br ${action.color} opacity-0 group-hover:opacity-10 rounded-full blur-2xl transition-opacity`} />
                        <div className={`w-12 h-12 bg-gradient-to-br ${action.color} rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-lg shadow-black/20`}>
                            <action.icon className="w-6 h-6 text-white" />
                        </div>
                        <h3 className="font-black text-white text-lg tracking-tight">{action.title}</h3>
                        <p className="text-[10px] text-slate-500 mt-1 font-bold uppercase tracking-wider">Access Now</p>
                    </Link>
                ))}
            </div>

            {/* 6. Today's Devotional */}
            {data.devotional ? (
                <div className="px-6">
                    <Link
                        href="/app/bible"
                        className="block relative p-8 bg-gradient-to-br from-indigo-900/40 to-slate-900/40 backdrop-blur-3xl rounded-[2.5rem] border border-white/5 group hover:border-indigo-500/30 transition-all active:scale-[0.98]"
                    >
                        <div className="absolute top-8 right-8 w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center border border-white/5 group-hover:rotate-12 transition-transform">
                            <Compass className="w-6 h-6 text-primary" />
                        </div>
                        <span className="px-3 py-1 bg-primary/20 rounded-full text-[10px] font-black text-indigo-300 uppercase tracking-[0.2em] mb-4 inline-block">Daily Word</span>
                        <div className="space-y-4">
                            <h2 className="text-2xl font-black text-white leading-tight">
                                {data.devotional.title}
                            </h2>
                            <p className="text-slate-400 text-sm font-medium leading-relaxed italic line-clamp-3">
                                &ldquo;{data.devotional.content}&rdquo;
                            </p>
                            <div className="flex items-center gap-2">
                                <div className="w-6 h-0.5 bg-primary rounded-full text-primary-foreground" />
                                <span className="text-[10px] font-black text-primary uppercase tracking-widest">
                                    {data.devotional.scripture}
                                </span>
                            </div>
                        </div>
                    </Link>
                </div>
            ) : (
                /* Fallback Devotional if none in DB - Competitive feel */
                <div className="px-6">
                    <div className="p-8 bg-slate-900/40 backdrop-blur-3xl rounded-[2.5rem] border border-dashed border-white/10 text-center space-y-4">
                        <Compass className="w-10 h-10 text-foreground mx-auto" />
                        <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">Connect with God daily</p>
                        <Link href="/app/bible" className="inline-block px-6 py-2 bg-white text-foreground rounded-full text-xs font-black uppercase tracking-wider">Read Bible</Link>
                    </div>
                </div>
            )}
        </div>
    );
}
