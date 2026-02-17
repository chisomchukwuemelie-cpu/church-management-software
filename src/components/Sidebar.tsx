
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
import { useSession } from "next-auth/react";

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
        label: "Analytics & Growth",
        icon: BarChart3,
        href: "/admin/analytics",
        color: "text-amber-500",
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
        icon: ShieldCheck,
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
    {
        label: "Billing & Subscription",
        icon: CreditCard,
        href: "/admin/billing",
        color: "text-green-500",
    },
    {
        label: "Security & Audit",
        icon: ShieldCheck,
        href: "/admin/settings/security",
        color: "text-indigo-500",
        allowedRoles: ["ADMIN", "SUPER_ADMIN"],
    },
    {
        label: "Team & Roles",
        icon: Users,
        href: "/admin/settings/users",
        color: "text-blue-500",
        allowedRoles: ["ADMIN", "SUPER_ADMIN"],
    },
    {
        label: "Check-in Kiosk",
        icon: ShieldCheck,
        href: "/admin/events/kiosk",
        color: "text-cyan-400",
    },
    {
        label: "System & Creator",
        icon: Zap,
        href: "/admin/system",
        color: "text-red-500",
        allowedRoles: ["SUPER_ADMIN"],
    },
];

interface SidebarProps {
    permissions?: string[];
}

export function Sidebar({ permissions = [] }: SidebarProps) {
    const pathname = usePathname();
    const { data: session } = useSession();
    const role = (session?.user as any)?.role;

    if (pathname === "/" || pathname === "/login" || pathname === "/signup" || pathname === "/register-church") return null;

    // Helper to check if route is allowed
    const isRouteAllowed = (route: any) => {
        // 1. Super Admin bypass
        if (role === "SUPER_ADMIN") return true;

        // 2. Check Role (Legacy)
        if (route.allowedRoles && !route.allowedRoles.includes(role || "")) return false;

        // 3. Check Permissions (New)
        if (route.requiredPermission) {
            // If explicit permission required, check it
            // Wildcard '*' in user permissions allows everything
            if (permissions.includes("*")) return true;
            if (!permissions.includes(route.requiredPermission)) return false;
        }

        return true;
    };

    return (
        <div className="space-y-4 py-4 flex flex-col h-full bg-[#0f172a]/95 backdrop-blur-xl text-white border-r border-slate-800 shadow-2xl relative overflow-hidden z-50">
            {/* Ambient Background Glow */}
            <div className="absolute top-0 left-0 w-full h-96 bg-indigo-500/10 rounded-full blur-3xl -translate-y-1/2 pointer-events-none z-0" />

            <div className="px-6 py-2 flex-1 relative z-10 overflow-y-auto custom-scrollbar">
                <Link href="/" className="flex items-center gap-3 mb-8 pl-2 group sticky top-0 bg-[#0f172a] z-20 py-2">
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

                <div className="space-y-1.5 pb-4">
                    {routes.filter(isRouteAllowed).map((route) => (
                        <Link
                            key={route.href}
                            href={route.href}
                            className={cn(
                                "group flex items-center p-3 text-sm font-medium rounded-xl transition-all duration-200 relative overflow-hidden",
                                pathname === route.href
                                    ? "text-white bg-indigo-600/10 shadow-[0_0_20px_rgba(99,102,241,0.15)] ring-1 ring-indigo-500/50 backdrop-blur-md"
                                    : "text-slate-400 hover:text-white hover:bg-white/5"
                            )}
                        >
                            <route.icon className={cn("h-4 w-4 mr-3 transition-colors duration-300",
                                pathname === route.href ? "text-indigo-400 drop-shadow-[0_0_8px_rgba(99,102,241,0.5)]" : "text-slate-500 group-hover:text-white"
                            )} />
                            <span className={cn("relative z-10 font-medium tracking-wide", pathname === route.href && "text-glow")}>{route.label}</span>
                            {pathname === route.href && (
                                <div className="absolute left-0 top-0 h-full w-1 bg-gradient-to-b from-indigo-400 to-indigo-600 rounded-r-full shadow-[0_0_15px_rgba(99,102,241,0.6)]" />
                            )}
                        </Link>
                    ))}
                </div>
            </div>
            <div className="px-6 py-4 border-t border-slate-800/50 bg-slate-900/30 backdrop-blur-sm space-y-2">
                {role === "SUPER_ADMIN" && (
                    <Link href="/super-admin" className="flex items-center gap-3 p-2.5 rounded-xl bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 transition-all cursor-pointer group mb-2">
                        <ShieldCheck className="h-5 w-5 text-red-500" />
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold text-red-500 truncate">Super Admin</p>
                            <p className="text-[10px] text-red-500/60 uppercase tracking-widest font-bold">Platform Control</p>
                        </div>
                    </Link>
                )}

                <Link href="/settings" className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-white/5 transition-colors cursor-pointer border border-transparent hover:border-slate-700/50 group">
                    <div className="h-9 w-9 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition-transform">
                        {session?.user?.name?.[0] || "U"}
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-white truncate group-hover:text-indigo-200">{session?.user?.name || "User"}</p>
                        <p className="text-xs text-slate-400 truncate">{session?.user?.email}</p>
                    </div>
                    <Settings className="h-4 w-4 text-slate-500 group-hover:text-white transition-colors" />
                </Link>
            </div>
        </div>
    );
}
