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
    Zap,
    ShieldCheck,
    FileText,
    Video,
    BookOpen,
    Layers,
    ChevronRight,
    Search,
    Bell,
    Globe
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useSession } from "next-auth/react";

const routes = [
    {
        label: "Dashboard",
        icon: LayoutDashboard,
        href: "/admin",
        category: "CORE"
    },
    {
        label: "Member Hub (App)",
        icon: Zap,
        href: "/app",
        category: "CORE"
    },
    {
        label: "Analytics & Growth",
        icon: BarChart3,
        href: "/admin/analytics",
        category: "INSIGHTS"
    },
    {
        label: "Service Reports",
        icon: FileText,
        href: "/admin/reports",
        category: "INSIGHTS"
    },
    {
        label: "People Directory",
        icon: Users,
        href: "/admin/people",
        category: "MANAGEMENT"
    },
    {
        label: "Calendar & Events",
        icon: Calendar,
        href: "/admin/calendar",
        category: "MANAGEMENT"
    },
    {
        label: "Communications",
        icon: MessageSquare,
        href: "/admin/communications",
        category: "ENGAGEMENT"
    },
    {
        label: "Finance & Giving",
        icon: CreditCard,
        href: "/admin/finance",
        category: "ENGAGEMENT"
    },
    {
        label: "Media Library",
        icon: Video,
        href: "/admin/media",
        category: "RESOURCES"
    },
    {
        label: "Bookstore",
        icon: BookOpen,
        href: "/admin/resources",
        category: "RESOURCES"
    },
    {
        label: "Check-in Kiosk",
        icon: ShieldCheck,
        href: "/admin/check-in",
        category: "OPERATIONS"
    },
    {
        label: "Departments",
        icon: Church,
        href: "/admin/units",
        category: "OPERATIONS"
    },
    {
        label: "Billing",
        icon: CreditCard,
        href: "/admin/billing",
        category: "ADMIN"
    },
    {
        label: "Settings",
        icon: Settings,
        href: "/admin/settings",
        category: "ADMIN"
    }
];

export function Sidebar({ permissions = [] }: { permissions?: string[] }) {
    const pathname = usePathname();
    const { data: session } = useSession();
    const role = (session?.user as any)?.role;

    // Filter categories
    const categories = ["CORE", "INSIGHTS", "MANAGEMENT", "ENGAGEMENT", "RESOURCES", "OPERATIONS", "ADMIN"];

    return (
        <div className="flex flex-col h-full bg-[#020617] text-slate-400 border-r border-white/5 select-none relative overflow-hidden">
            {/* Design Elements */}
            <div className="absolute top-0 left-0 w-full h-64 bg-indigo-600/5 blur-[80px] -translate-y-1/2" />

            {/* Header */}
            <div className="px-8 py-10 relative z-10 flex items-center justify-between">
                <Link href="/" className="flex items-center gap-3 group">
                    <div className="w-10 h-10 bg-gradient-to-tr from-indigo-600 to-violet-500 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition-transform duration-500">
                        <Church className="h-5 w-5 text-white" />
                    </div>
                    <div>
                        <h1 className="text-xl font-black tracking-tight text-white italic uppercase leading-none">RHEMA SUITE</h1>
                        <p className="text-[9px] text-indigo-400 font-black tracking-[0.2em] uppercase mt-1">Church OS</p>
                    </div>
                </Link>
            </div>

            {/* Navigation */}
            <div className="flex-1 px-4 py-2 space-y-8 overflow-y-auto no-scrollbar relative z-10">
                {categories.map((cat) => (
                    <div key={cat} className="space-y-2">
                        <h3 className="px-4 text-[10px] font-black text-slate-600 uppercase tracking-[0.2em] mb-4">{cat}</h3>
                        <div className="space-y-1">
                            {routes.filter(r => r.category === cat).map((route) => {
                                const isActive = pathname === route.href || (route.href !== "/admin" && pathname?.startsWith(route.href));
                                return (
                                    <Link
                                        key={route.href}
                                        href={route.href}
                                        className={cn(
                                            "group flex items-center px-4 py-3 rounded-2xl transition-all duration-300 relative overflow-hidden",
                                            isActive
                                                ? "bg-white/5 text-white shadow-xl shadow-black/20 ring-1 ring-white/10"
                                                : "hover:bg-white/[0.03] hover:text-slate-200"
                                        )}
                                    >
                                        {isActive && (
                                            <motion.div
                                                layoutId="active-pill"
                                                className="absolute left-0 w-1 h-5 bg-indigo-500 rounded-full"
                                                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                                            />
                                        )}
                                        <route.icon className={cn(
                                            "w-4 h-4 mr-4 transition-all duration-500",
                                            isActive ? "text-indigo-400 scale-110" : "text-slate-500 group-hover:text-slate-300"
                                        )} />
                                        <span className={cn(
                                            "text-xs font-bold tracking-wide uppercase italic",
                                            isActive ? "text-white" : "text-slate-400"
                                        )}>
                                            {route.label}
                                        </span>
                                        {isActive && (
                                            <div className="absolute right-4">
                                                <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(99,102,241,0.8)]" />
                                            </div>
                                        )}
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </div>

            {/* Profile Section */}
            <div className="p-6 border-t border-white/5 bg-slate-950/50 backdrop-blur-xl shrink-0">
                <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-white/10 transition-colors group cursor-pointer">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white font-black shadow-lg shadow-indigo-500/10 group-hover:scale-105 transition-transform duration-500 uppercase italic">
                        {session?.user?.name?.[0] || "U"}
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-xs font-black text-white truncate uppercase italic">{session?.user?.name || "Church Admin"}</p>
                        <p className="text-[10px] text-slate-500 truncate font-bold">{session?.user?.email}</p>
                    </div>
                    <Settings className="w-4 h-4 text-slate-600 group-hover:text-white transition-all transform group-hover:rotate-90 duration-500" />
                </div>
            </div>
        </div>
    );
}
