"use client";

import { Bell, LayoutDashboard, User } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

interface PersonalizedHeaderProps {
    member?: any;
}

export function PersonalizedHeader({ member }: PersonalizedHeaderProps) {
    const [greeting, setGreeting] = useState("Good Morning");
    const initials = member ? `${member.firstName[0]}${member.lastName[0]}` : "??";

    useEffect(() => {
        const hour = new Date().getHours();
        if (hour < 12) setGreeting("Good Morning");
        else if (hour < 18) setGreeting("Good Afternoon");
        else setGreeting("Welcome");
    }, []);

    return (
        <div className="pt-10 px-6 flex items-center justify-between relative z-30">
            <Link href="/app/profile" className="flex items-center gap-4 group">
                {/* Avatar with Ring */}
                <div className="relative">
                    <div className="w-14 h-14 rounded-2xl bg-slate-900 border border-white/10 p-1 group-hover:border-indigo-500/50 transition-all shadow-2xl">
                        <div className="w-full h-full rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-black text-lg shadow-inner">
                            {initials}
                        </div>
                    </div>
                    {/* Status Dot */}
                    <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-[3px] border-[#020617] shadow-lg text-white" />
                </div>

                <div className="flex flex-col">
                    <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] mb-0.5">
                        {greeting},
                    </p>
                    <h1 className="text-xl font-black text-white group-hover:text-indigo-400 transition-colors tracking-tight">
                        {member?.firstName || "Member"}
                    </h1>
                </div>
            </Link>

            <div className="flex items-center gap-3">
                <Link
                    href="/admin"
                    className="w-12 h-12 flex items-center justify-center bg-white/5 backdrop-blur-md rounded-2xl text-slate-400 hover:text-primary/80 hover:bg-white/10 transition-all border border-white/5 active:scale-90"
                    title="Switch to Admin"
                >
                    <LayoutDashboard className="w-5 h-5" />
                </Link>
                <Link
                    href="/app/notifications"
                    className="w-12 h-12 flex items-center justify-center bg-white/5 backdrop-blur-md rounded-2xl text-slate-400 hover:text-white hover:bg-white/10 transition-all relative border border-white/5 active:scale-90"
                >
                    <Bell className="w-5 h-5" />
                    <span className="absolute top-3.5 right-3.5 w-2 h-2 bg-rose-500 rounded-full border-2 border-[#020617] animate-pulse text-white" />
                </Link>
            </div>
        </div>
    );
}
