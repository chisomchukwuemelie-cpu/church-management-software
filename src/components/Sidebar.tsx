"use client";

import Link from "next/link";
import Image from "next/image";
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
    Globe,
    Network,
    AlertTriangle,
    Landmark,
    Box,
    GraduationCap,
} from "lucide-react";
import { motion } from "framer-motion";
import { useSession } from "next-auth/react";
import { useUnitRole } from "@/components/LayoutWrapper";

const routes = [
    {
        label: "Dashboard",
        icon: LayoutDashboard,
        href: "/admin",
        category: "CORE"
    },
    {
        label: "Member Portal",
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

// Phase 3: Hierarchy & Accountability routes (shown to parent-level admins)
const networkRoutes = [
    { label: "Hierarchy",   icon: Network,        href: "/admin/hierarchy",   category: "NETWORK" },
    { label: "Compliance",  icon: AlertTriangle,  href: "/admin/compliance",  category: "NETWORK" },
    { label: "Remittance",  icon: Landmark,       href: "/admin/remittance",  category: "NETWORK" },
    { label: "Assets",      icon: Box,            href: "/admin/assets",      category: "NETWORK" },
    { label: "Training",    icon: GraduationCap,  href: "/admin/training",    category: "NETWORK" },
];

// Roles that can see the NETWORK section
const PARENT_ROLES = new Set(["HQ_ADMIN", "REGIONAL_ADMIN", "DISTRICT_ADMIN", "ZONAL_ADMIN", "CHURCH_ADMIN"]);

export function Sidebar({ permissions = [] }: { permissions?: string[] }) {
    const pathname  = usePathname();
    const { data: session } = useSession();
    const unitRole  = useUnitRole();

    // Filter categories
    const categories = ["CORE", "INSIGHTS", "MANAGEMENT", "ENGAGEMENT", "RESOURCES", "OPERATIONS", "ADMIN"];
    const showNetwork = PARENT_ROLES.has(unitRole);

    const allRoutes = showNetwork ? [...routes, ...networkRoutes] : routes;
    const allCategories = showNetwork
        ? [...categories, "NETWORK"]
        : categories;

    return (
        <div className="flex flex-col h-full bg-[#020617] text-slate-400 border-r border-white/5 select-none relative overflow-hidden">
            {/* Design Elements */}
            <div className="absolute top-0 left-0 w-full h-64 bg-primary/5 blur-[80px] -translate-y-1/2 text-primary-foreground" />

            {/* Header */}
            <div className="px-8 py-10 relative z-10 flex items-center justify-between">
                <Link href="/" className="flex items-center gap-3 group">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition-transform duration-500 overflow-hidden relative bg-white">
                        <Image src="/logo.png" alt="Rhema Suite Logo" fill className="object-cover" />
                    </div>
                    <div>
                        <h1 className="text-[15px] font-bold tracking-tight text-white leading-none">Rhema Suite</h1>
                        <p className="text-[10px] text-primary font-semibold tracking-wider uppercase mt-0.5">Church OS</p>
                    </div>
                </Link>
            </div>

            {/* Navigation */}
            <div className="flex-1 px-4 py-2 space-y-8 overflow-y-auto no-scrollbar relative z-10">
                {allCategories.map((cat) => (
                    <div key={cat} className="space-y-2">
                        <h3 className="px-4 text-[10px] font-semibold text-slate-600 uppercase tracking-widest mb-2">
                            {cat === "NETWORK" ? "Network" : cat}
                        </h3>
                        <div className="space-y-1">
                            {allRoutes.filter(r => r.category === cat).map((route) => {
                                const isActive = pathname === route.href || (route.href !== "/admin" && pathname?.startsWith(route.href));
                                return (
                                    <Link
                                        key={route.href}
                                        href={route.href}
                                        className={cn(
                                            "group flex items-center px-4 py-2.5 rounded-xl transition-all duration-200 relative",
                                            isActive
                                                ? "bg-primary/10 text-primary"
                                                : "hover:bg-white/[0.04] hover:text-slate-200 text-slate-400"
                                        )}
                                    >
                                        {isActive && (
                                            <motion.div
                                                layoutId="active-pill"
                                                className="absolute left-0 w-0.5 h-5 bg-primary rounded-full"
                                                transition={{ type: "spring", stiffness: 400, damping: 35 }}
                                            />
                                        )}
                                        <route.icon className={cn(
                                            "w-4 h-4 mr-3 flex-shrink-0 transition-colors duration-200",
                                            isActive ? "text-primary" : "text-slate-500 group-hover:text-slate-300"
                                        )} />
                                        <span className={cn(
                                            "text-[13px] font-medium tracking-normal",
                                            isActive ? "text-primary font-semibold" : "text-slate-400 group-hover:text-slate-200"
                                        )}>
                                            {route.label}
                                        </span>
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
                    <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold shadow-md text-sm uppercase">
                        {session?.user?.name?.[0] || "U"}
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-[13px] font-semibold text-white truncate">{session?.user?.name || "Church Admin"}</p>
                        <p className="text-[11px] text-slate-500 truncate">{session?.user?.email}</p>
                    </div>
                    <Settings className="w-4 h-4 text-slate-600 group-hover:text-white transition-all transform group-hover:rotate-90 duration-500" />
                </div>
            </div>
        </div>
    );
}
