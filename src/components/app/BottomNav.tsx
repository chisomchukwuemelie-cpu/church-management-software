"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Video, Heart, Users, User } from "lucide-react";
import { cn } from "@/lib/utils";

const tabs = [
    { href: "/app", label: "Home", icon: Home },
    { href: "/app/sermons", label: "Sermons", icon: Video },
    { href: "/app/give", label: "Give", icon: Heart },
    { href: "/app/community", label: "Community", icon: Users },
    { href: "/app/profile", label: "Profile", icon: User },
];

export function BottomNav() {
    const pathname = usePathname();

    return (
        <div className="fixed bottom-0 left-0 right-0 z-50 safe-area-bottom">
            <div className="bg-[#020617]/90 backdrop-blur-2xl border-t border-white/5 px-2 pb-safe">
                <div className="max-w-lg mx-auto flex items-center justify-around">
                    {tabs.map((tab) => {
                        const isActive = pathname === tab.href || (tab.href !== "/app" && pathname.startsWith(tab.href));
                        return (
                            <Link
                                key={tab.href}
                                href={tab.href}
                                className={cn(
                                    "flex flex-col items-center gap-1 py-3 px-4 rounded-2xl transition-all duration-300 relative group min-w-[60px]",
                                    isActive ? "text-white" : "text-slate-600 hover:text-slate-400"
                                )}
                            >
                                {/* Active glow */}
                                {isActive && (
                                    <div className="absolute inset-0 bg-white/5 rounded-2xl" />
                                )}
                                {/* Give button special style */}
                                {tab.href === "/app/give" ? (
                                    <div className={cn(
                                        "relative w-12 h-12 rounded-2xl flex items-center justify-center shadow-2xl transition-all duration-300",
                                        isActive
                                            ? "bg-gradient-to-br from-rose-500 to-pink-600 shadow-rose-500/40 scale-110"
                                            : "bg-gradient-to-br from-rose-500/80 to-pink-600/80 group-hover:scale-105"
                                    )}>
                                        <tab.icon className="w-5 h-5 text-white" />
                                    </div>
                                ) : (
                                    <div className={cn(
                                        "w-10 h-10 flex items-center justify-center rounded-xl transition-all duration-300",
                                        isActive && "bg-primary/10"
                                    )}>
                                        <tab.icon className={cn(
                                            "w-5 h-5 transition-all duration-300",
                                            isActive
                                                ? "text-primary drop-shadow-[0_0_8px_rgba(99,102,241,0.8)]"
                                                : "text-slate-600 group-hover:text-slate-400"
                                        )} />
                                    </div>
                                )}
                                {/* Label */}
                                <span className={cn(
                                    "text-[9px] font-black uppercase tracking-widest transition-all duration-300",
                                    isActive ? "text-indigo-300" : "text-slate-700 group-hover:text-slate-500",
                                    tab.href === "/app/give" && "mt-1"
                                )}>
                                    {tab.label}
                                </span>
                                {/* Active dot indicator */}
                                {isActive && tab.href !== "/app/give" && (
                                    <div className="absolute -bottom-0.5 w-1 h-1 bg-primary rounded-full shadow-[0_0_6px_rgba(99,102,241,0.8)] text-primary-foreground" />
                                )}
                            </Link>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
