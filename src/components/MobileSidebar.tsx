
"use client";

import { Menu, X } from "lucide-react";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { Sidebar } from "@/components/Sidebar";

export const MobileSidebar = () => {
    const [isOpen, setIsOpen] = useState(false);
    const pathname = usePathname();

    // Close sidebar on route change
    useEffect(() => {
        setIsOpen(false);
    }, [pathname]);

    if (isOpen) {
        return (
            <div className="relative z-[100] md:hidden">
                {/* Backdrop */}
                <div
                    className="fixed inset-0 bg-black/80 backdrop-blur-sm"
                    onClick={() => setIsOpen(false)}
                />

                {/* Sidebar Container */}
                <div className="fixed inset-y-0 left-0 w-72 bg-gray-900 p-0 border-r border-slate-800 shadow-2xl flex flex-col">
                    <div className="absolute top-4 right-4 z-50">
                        <button
                            onClick={() => setIsOpen(false)}
                            className="p-2 bg-slate-800 rounded-full text-white hover:bg-slate-700"
                        >
                            <X className="h-5 w-5" />
                        </button>
                    </div>
                    <Sidebar />
                </div>
            </div>
        );
    }

    return (
        <button
            onClick={() => setIsOpen(true)}
            className="md:hidden p-3 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors fixed top-4 left-4 z-40"
        >
            <Menu className="h-6 w-6 text-slate-900 dark:text-white" />
        </button>
    );
}
