
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
    Users,
    LayoutDashboard,
    Calendar,
    CreditCard,
    Settings,
    Church,
    BarChart3,
    MessageSquare,
    CheckSquare,
    Video,
    BookOpen,
    Sparkles,
    Zap,
    ShieldCheck
} from "lucide-react";
import { CommandPalette } from "./CommandPalette";

const routes = [
    {
        label: "Dashboard",
        icon: LayoutDashboard,
        href: "/admin",
        color: "text-sky-500",
    },
    {
        label: "Member Hub (App)",
        icon: Zap,
        href: "/app",
        color: "text-indigo-500",
    },
    {
        label: "People Directory",
        icon: Users,
        href: "/admin/people",
        color: "text-violet-500",
    },
    {
        label: "Calendar & Events",
        icon: Calendar,
        href: "/admin/calendar",
        color: "text-pink-500",
    },
    {
        label: "Communications",
        icon: MessageSquare,
        href: "/admin/communications",
        color: "text-emerald-500",
    },
    {
        label: "Finance & Giving",
        icon: CreditCard,
        href: "/admin/finance",
        color: "text-emerald-500",
    },
    {
        label: "Media Library",
        icon: Video,
        href: "/admin/media",
        color: "text-rose-500",
    },
    {
        label: "Bookstore / Resources",
        icon: BookOpen,
        href: "/admin/resources",
        color: "text-amber-500",
    },
    {
        label: "Child Check-in",
        icon: ShieldCheck, // Changed from Zap to ShieldCheck (import needed)
        href: "/admin/check-in",
        color: "text-cyan-500",
    },
    {
        label: "Departments & Hubs",
        icon: Church,
        href: "/admin/units",
        color: "text-slate-400",
    },
    {
        label: "Settings",
        icon: Settings,
        href: "/settings",
    },
];

export function Sidebar() {
    const pathname = usePathname();

    if (pathname === "/" || pathname === "/login" || pathname === "/signup") return null;

    return (
        <div className="space-y-4 py-4 flex flex-col h-full bg-[#0f172a]/95 backdrop-blur-xl text-white border-r border-slate-800 shadow-2xl relative overflow-hidden z-50">
            {/* Ambient Background Glow */}
            <div className="absolute top-0 left-0 w-full h-96 bg-indigo-500/10 rounded-full blur-3xl -translate-y-1/2 pointer-events-none z-0" />

            <div className="px-6 py-2 flex-1 relative z-10">
                <Link href="/" className="flex items-center gap-3 mb-8 pl-2 group">
                    <div className="p-2.5 bg-indigo-600 rounded-xl shadow-lg shadow-indigo-500/30 group-hover:scale-105 transition-transform duration-300 ring-1 ring-white/10">
                        <Church className="h-6 w-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-white group-hover:text-indigo-200 transition-colors">Lumina</h1>
                        <p className="text-[10px] text-slate-300 font-semibold tracking-widest uppercase ml-0.5">Church OS</p>
                    </div>
                </Link>

                <div className="mb-6">
                    <CommandPalette />
                </div>

                <div className="space-y-1.5">
                    {routes.map((route) => (
                        <Link
                            key={route.href}
                            href={route.href}
                            className={cn(
                                "group flex items-center p-3 text-sm font-medium rounded-xl transition-all duration-200 relative overflow-hidden",
                                pathname === route.href
                                    ? "text-white bg-indigo-600/20 shadow-inner shadow-indigo-500/10 ring-1 ring-indigo-500/30 backdrop-blur-md"
                                    : "text-slate-300 hover:text-white hover:bg-white/5"
                            )}
                        >
                            <route.icon className={cn("h-4 w-4 mr-3 transition-colors duration-300",
                                pathname === route.href ? route.color : "text-slate-400 group-hover:text-white"
                            )} />
                            <span className="relative z-10">{route.label}</span>
                            {pathname === route.href && (
                                <div className="absolute left-0 top-0 h-full w-1 bg-indigo-500 rounded-r-full shadow-[0_0_10px_rgba(99,102,241,0.5)]" />
                            )}
                        </Link>
                    ))}
                </div>
            </div>
            <div className="px-6 py-4 border-t border-slate-800/50 bg-slate-900/30 backdrop-blur-sm">
                <Link href="/settings" className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-white/5 transition-colors cursor-pointer border border-transparent hover:border-slate-700/50 group">
                    <div className="h-9 w-9 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition-transform">
                        A
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-white truncate group-hover:text-indigo-200">Admin User</p>
                        <p className="text-xs text-slate-400 truncate">admin@lumina.org</p>
                    </div>
                    <Settings className="h-4 w-4 text-slate-500 group-hover:text-white transition-colors" />
                </Link>
            </div>
        </div>
    );
}
