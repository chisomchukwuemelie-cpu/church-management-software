"use client";

import { ChevronLeft, Bell } from "lucide-react";
import { useRouter, usePathname } from "next/navigation";

export function MobileHeader() {
    const router = useRouter();
    const pathname = usePathname();

    // Don't show on root tab pages (Home, Community, Give, etc)
    const isRootTab = ["/app", "/app/community", "/app/give", "/app/communications", "/app/profile"].includes(pathname);

    // Title Map
    const getTitle = () => {
        if (pathname.includes("/profile")) return "Profile";
        if (pathname.includes("/give")) return "Giving";
        if (pathname.includes("/community")) return "Community";
        if (pathname.includes("/communications")) return "Inbox";
        if (pathname.includes("/events")) return "Events";
        if (pathname.includes("/sermons")) return "Sermons";
        return "Lumina";
    };

    if (pathname === "/app") return (
        <div className="flex items-center justify-between p-6 pb-2 w-full max-w-7xl mx-auto">
            <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Good Morning</p>
                <h1 className="text-2xl font-black text-white tracking-tight">Sunday Service 🌟</h1>
            </div>
            <button className="p-2 bg-white/5 rounded-full border border-white/10 text-slate-300">
                <Bell className="w-5 h-5" />
            </button>
        </div>
    );

    return (
        <div className="sticky top-0 bg-[#020617]/80 backdrop-blur-md z-40 border-b border-white/5">
            <div className="flex items-center gap-4 p-4 w-full max-w-7xl mx-auto">
                {!isRootTab && (
                    <button
                        onClick={() => router.back()}
                        className="p-2 -ml-2 hover:bg-white/5 rounded-full transition-colors text-slate-300"
                    >
                        <ChevronLeft className="w-6 h-6" />
                    </button>
                )}
                <h1 className="text-lg font-bold text-white tracking-tight flex-1 text-center pr-8">
                    {getTitle()}
                </h1>
            </div>
        </div>
    );
}
