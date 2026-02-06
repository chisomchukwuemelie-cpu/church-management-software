"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    Home,
    MessageCircle,
    Heart,
    User,
    BookOpen,
    Users
} from "lucide-react";
import { OnboardingTour } from "@/components/OnboardingTour";
import { MobileHeader } from "@/components/MobileHeader";

export default function AppLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const pathname = usePathname();

    const navItems = [
        { label: "Home", href: "/app", icon: Home },
        { label: "Connect", href: "/app/community", icon: Users },
        { label: "Give", href: "/app/give", icon: Heart },
        { label: "Inbox", href: "/app/communications", icon: MessageCircle },
        { label: "Profile", href: "/app/profile", icon: User },
    ];

    return (
        <div className="flex flex-col min-h-screen bg-[#020617] text-slate-100 w-full mx-auto relative overflow-hidden font-sans selection:bg-indigo-500/30">
            {/* Dynamic Background Mesh */}
            <div className="fixed top-0 left-0 w-full h-full pointer-events-none overflow-hidden z-0 bg-[#020617]">
                <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] bg-indigo-600/10 rounded-full blur-[120px] animate-pulse-slow" />
                <div className="absolute bottom-[-20%] left-[-10%] w-[600px] h-[600px] bg-purple-600/10 rounded-full blur-[120px] animate-pulse-slow delay-1000" />
                <div className="absolute top-[20%] left-[20%] w-[400px] h-[400px] bg-blue-600/5 rounded-full blur-[100px] animate-pulse-slow delay-500" />
                <div className="absolute w-full h-full bg-noise opacity-[0.03]" />
            </div>

            <MobileHeader />

            {/* Content Area */}
            <main className="flex-1 overflow-y-auto pb-28 relative z-10 scrollbar-hide w-full max-w-7xl mx-auto">
                {children}
            </main>

            {/* Floating Bottom Navigation */}
            <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-full max-w-[90%] md:max-w-md z-50">
                <nav className="bg-[#0f172a]/80 backdrop-blur-xl border border-white/10 rounded-full shadow-2xl shadow-indigo-950/50 px-2 py-2 flex items-center justify-between">
                    {navItems.map((item) => {
                        const isActive = pathname === item.href;
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`flex flex-col items-center justify-center w-12 h-12 rounded-full transition-all duration-300 relative group
                                    ${isActive
                                        ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/30"
                                        : "text-slate-400 hover:text-white hover:bg-white/5"
                                    }`}
                            >
                                <item.icon className={`w-5 h-5 transition-transform ${isActive ? "scale-100" : "scale-90 group-hover:scale-100"}`} />
                                {isActive && (
                                    <span className="absolute -bottom-1 w-1 h-1 bg-white rounded-full opacity-50" />
                                )}
                            </Link>
                        );
                    })}
                </nav>
            </div>

            <OnboardingTour />
        </div>
    );
}
