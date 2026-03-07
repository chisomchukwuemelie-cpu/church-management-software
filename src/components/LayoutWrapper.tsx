
"use client";

import { usePathname } from "next/navigation";
import { Sidebar } from "@/components/Sidebar";
import { MobileSidebar } from "@/components/MobileSidebar";
import { cn } from "@/lib/utils";
import { PwaInstallBanner } from "@/components/PwaInstallBanner";


import { createContext, useContext } from "react";

const PermissionsContext = createContext<string[]>([]);

export const useUserPermissions = () => useContext(PermissionsContext);

export function LayoutWrapper({ children, permissions = [] }: { children: React.ReactNode; permissions?: string[] }) {
    const pathname = usePathname();
    const isApp = pathname?.startsWith("/app");
    const isLogin = pathname === "/login";
    const isAdmin = pathname?.startsWith("/admin");
    const isSuperAdmin = pathname?.startsWith("/super-admin");

    // Only show sidebar for Admin and Super Admin areas
    const showSidebar = isAdmin || isSuperAdmin;

    return (
        <PermissionsContext.Provider value={permissions}>
            <div className="h-full relative">
                {showSidebar && (
                    <>
                        <div className="hidden h-full md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 z-[49] bg-[#020617] border-r border-white/5 pointer-events-auto">
                            <Sidebar permissions={permissions} />
                        </div>
                        <MobileSidebar />
                    </>
                )}
                <main className={cn(
                    "h-full transition-all duration-500 ease-in-out bg-noise",
                    showSidebar ? "md:pl-64 bg-[#020617]" : "bg-white dark:bg-[#020617]"
                )}>
                    <div className="h-full w-full">
                        {children}
                    </div>
                    <PwaInstallBanner />
                </main>
            </div>
        </PermissionsContext.Provider>
    );
}

