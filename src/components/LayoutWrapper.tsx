"use client";

import { usePathname } from "next/navigation";
import { Sidebar } from "@/components/Sidebar";
import { MobileSidebar } from "@/components/MobileSidebar";
import { cn } from "@/lib/utils";
import { createContext, useContext } from "react";

// ─── Permissions Context ──────────────────────────────────────────────────────
// Provides both legacy string[] permissions AND the hierarchy unitRole
// to any client component in the tree.

interface PermissionsContextValue {
  permissions: string[];
  unitRole: string;
}

const PermissionsContext = createContext<PermissionsContextValue>({
  permissions: [],
  unitRole: "CHURCH_ADMIN",
});

export const useUserPermissions = () => useContext(PermissionsContext);
export const useUnitRole = () => useContext(PermissionsContext).unitRole;

export function LayoutWrapper({
  children,
  permissions = [],
  unitRole = "CHURCH_ADMIN",
}: {
  children: React.ReactNode;
  permissions?: string[];
  unitRole?: string;
}) {
    const pathname = usePathname();
    const isAdmin      = pathname?.startsWith("/admin");
    const isSuperAdmin = pathname?.startsWith("/super-admin");

    const showSidebar = isAdmin || isSuperAdmin;

    return (
        <PermissionsContext.Provider value={{ permissions, unitRole }}>
            <div className="min-h-screen relative">
                {showSidebar && (
                    <>
                        <div className="hidden min-h-screen md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 z-[49] bg-[#020617] border-r border-white/5 pointer-events-auto">
                            <Sidebar permissions={permissions} />
                        </div>
                        <MobileSidebar />
                    </>
                )}
                <main className={cn(
                    "min-h-screen transition-all duration-500 ease-in-out bg-noise",
                    showSidebar ? "md:pl-64 bg-[#020617]" : "bg-white dark:bg-[#020617]"
                )}>
                    <div className="min-h-screen w-full flex flex-col">
                        {children}
                    </div>
                </main>
            </div>
        </PermissionsContext.Provider>
    );
}
