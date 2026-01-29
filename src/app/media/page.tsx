"use client";

import MediaGrid from "@/components/media/MediaGrid";

export default function MediaPage() {
    return (
        <div className="p-6 max-w-[1600px] mx-auto min-h-screen">
            <div className="mb-8">
                <h1 className="text-3xl font-bold tracking-tight text-slate-900">Media Library</h1>
                <p className="text-slate-500 mt-1">Manage sermon archives, videos, and digital assets.</p>
            </div>

            <MediaGrid />
        </div>
    );
}
