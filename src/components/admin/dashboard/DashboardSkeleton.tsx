"use client";

import { Skeleton } from "@/components/ui/skeleton";

export default function DashboardSkeleton() {
    return (
        <div className="p-8 space-y-12 bg-[#020617] min-h-screen">
            <div className="space-y-4">
                <Skeleton className="h-4 w-40 bg-white/5" />
                <Skeleton className="h-16 w-96 bg-white/5 rounded-2xl" />
            </div>

            <Skeleton className="h-64 w-full bg-white/5 rounded-[3rem]" />

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {[...Array(4)].map((_, i) => (
                    <Skeleton key={i} className="h-48 w-full bg-white/5 rounded-[3rem]" />
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <Skeleton className="lg:col-span-2 h-[500px] bg-white/5 rounded-[3rem]" />
                <Skeleton className="h-[500px] bg-white/5 rounded-[3rem]" />
            </div>
        </div>
    );
}
