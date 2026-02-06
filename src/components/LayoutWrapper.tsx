
"use client";

import { usePathname } from "next/navigation";
import { Sidebar } from "@/components/Sidebar";
import { MobileSidebar } from "@/components/MobileSidebar";
import { cn } from "@/lib/utils";

export function LayoutWrapper({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const isApp = pathname?.startsWith("/app");
    const isLogin = pathname === "/login";

    // Don't show admin sidebar if in the Member Hub or Login page
    const showSidebar = !isApp && !isLogin;

    return (
        <div className="h-full relative">
            {showSidebar && (
                <>
                    <div className="hidden h-full md:flex md:w-72 md:flex-col md:fixed md:inset-y-0 z-[49] bg-gray-900 border-r border-slate-800 pointer-events-auto">
                        <Sidebar />
                    </div>
                    <MobileSidebar />
                </>
            )}
            <main className={cn(
                "h-full transition-all duration-500 ease-in-out bg-noise",
                showSidebar ? "md:pl-72 bg-slate-50 dark:bg-[#020617]" : "bg-white dark:bg-[#020617]"
            )}>
                <div className="h-full w-full animate-fade-in-up">
                    {children}
                </div>
            </main>
        </div>
    );
}

