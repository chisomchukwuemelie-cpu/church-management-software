"use client";

import dynamic from "next/dynamic";
import { Loader2 } from "lucide-react";

// Dynamically import the map component with no SSR
const MemberHeatmapClient = dynamic(() => import("./MemberHeatmapClient"), {
    ssr: false,
    loading: () => (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm h-full flex flex-col items-center justify-center min-h-[300px]">
            <Loader2 className="w-8 h-8 text-indigo-500 animate-spin mb-2" />
            <p className="text-sm text-slate-500">Loading Map (Enugu)...</p>
        </div>
    ),
});

interface MemberHeatmapProps {
    members?: any[];
}

export default function MemberHeatmap({ members }: MemberHeatmapProps) {
    return <MemberHeatmapClient members={members} />;
}
