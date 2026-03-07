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
        if (pathname.includes("/notifications")) return "Notifications";
        if (pathname.includes("/bible")) return "Scriptorium";
        if (pathname.includes("/volunteer")) return "Volunteer Hub";
        if (pathname.includes("/events")) return "Events";
        if (pathname.includes("/sermons")) return "Sermons";
        return "Rhema Suite";
    };

    if (pathname === "/app") return null;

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
                <h1 className="text-lg font-bold text-white tracking-tight flex-1">
                    {getTitle()}
                </h1>
                <button
                    onClick={() => router.push("/app/notifications")}
                    className="p-2 hover:bg-white/5 rounded-2xl transition-all relative"
                >
                    <Bell className="w-5 h-5 text-slate-400" />
                </button>
            </div>
        </div>
    );
}
