"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    Home,
    MessageCircle,
    Heart,
    User,
    BookOpen,
    Users,
    Scan,
    Shield
} from "lucide-react";
import { OnboardingTour } from "@/components/OnboardingTour";
import { MobileHeader } from "@/components/MobileHeader";
import { ServiceWorkerRegister } from "@/components/ServiceWorkerRegister";
import { HubErrorBoundary } from "@/components/hub/HubErrorBoundary";
import { getLeaderAssignedGroups } from "@/app/actions/leader";
import { useEffect, useState } from "react";

export default function AppLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const pathname = usePathname();
    const [isLeader, setIsLeader] = useState(false);

    useEffect(() => {
        getLeaderAssignedGroups().then(res => {
            if (res.success && res.isLeader) {
                setIsLeader(true);
            }
        });
    }, []);

    const navItems = [
        { label: "Home", href: "/app", icon: Home },
        { label: "Check-In", href: "/app/check-in", icon: Scan },
        { label: "Give", href: "/app/give", icon: Heart },
        ...(isLeader ? [{ label: "Leader", href: "/app/leader", icon: Shield }] : []),
        { label: "Inbox", href: "/app/communications", icon: MessageCircle },
        { label: "Profile", href: "/app/profile", icon: User },
    ];

    return (
        <div className="flex flex-col min-h-screen bg-[#020617] text-slate-100 w-full mx-auto relative overflow-hidden font-sans selection:bg-indigo-500/30">
            {/* Dynamic Background Mesh */}
            <div className="fixed top-0 left-0 w-full h-full pointer-events-none overflow-hidden z-0 bg-[#020617]">
                <div className="absolute top-[-20%] right-[-10%] w-[800px] h-[800px] bg-indigo-600/15 rounded-full blur-[160px] animate-pulse-slow" />
                <div className="absolute bottom-[-20%] left-[-10%] w-[800px] h-[800px] bg-purple-600/10 rounded-full blur-[160px] animate-pulse-slow delay-1000" />
                <div className="absolute top-[20%] left-[20%] w-[600px] h-[600px] bg-blue-600/5 rounded-full blur-[140px] animate-pulse-slow delay-500" />
                <div className="absolute w-full h-full bg-noise opacity-[0.05]" />
            </div>

            <MobileHeader />

            {/* Content Area */}
            <main className="flex-1 overflow-y-auto pb-32 relative z-10 scrollbar-hide w-full max-w-lg mx-auto">
                <div className="mt-2 min-h-screen">
                    <HubErrorBoundary>
                        {children}
                    </HubErrorBoundary>
                </div>
            </main>

            {/* Floating Bottom Navigation */}
            <div className="fixed bottom-8 left-1/2 -translate-x-1/2 w-full max-w-[85%] z-50">
                <nav className="bg-[#0f172a]/90 backdrop-blur-2xl border border-white/10 rounded-[2.5rem] shadow-[0_20px_50px_-15px_rgba(0,0,0,0.5)] px-3 py-3 flex items-center justify-between">
                    {navItems.map((item) => {
                        const isActive = pathname === item.href;
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`flex flex-col items-center justify-center w-14 h-14 rounded-2xl transition-all duration-500 relative group
                                    ${isActive
                                        ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/40 scale-105"
                                        : "text-slate-500 hover:text-white hover:bg-white/5"
                                    }`}
                            >
                                <item.icon className={`w-6 h-6 transition-transform ${isActive ? "scale-100" : "scale-90 group-hover:scale-100"}`} />
                                {isActive && (
                                    <div className="absolute -bottom-1 w-1 h-1 bg-white rounded-full shadow-[0_0_10px_2px_rgba(255,255,255,0.5)]" />
                                )}
                            </Link>
                        );
                    })}
                </nav>
            </div>

            <OnboardingTour />
            <ServiceWorkerRegister />
        </div>
    );
}
