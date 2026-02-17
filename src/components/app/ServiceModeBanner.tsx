"use client";

import { Play, Share2, Video } from "lucide-react";
import Link from "next/link";

interface ServiceModeBannerProps {
    event?: any;
}

export function ServiceModeBanner({ event }: ServiceModeBannerProps) {
    return (
        <div className="px-6 animate-in fade-in slide-in-from-bottom-4 duration-1000">
            <Link
                href="/app/sermons"
                className="block relative w-full rounded-3xl overflow-hidden group shadow-2xl active:scale-[0.98] transition-all"
            >
                {/* Background Layer */}
                <div className="absolute inset-0 bg-[#020617]" />

                {/* Dynamic Gradient Animation */}
                <div className="absolute inset-0 bg-gradient-to-r from-rose-600 via-rose-500 to-orange-500 opacity-90 transition-all group-hover:scale-105 duration-700" />

                {/* Mesh/Texture Overlays */}
                <div className="absolute inset-0 mix-blend-overlay opacity-30 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]" />

                {/* Content Container */}
                <div className="relative z-10 p-6 flex items-center justify-between">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2">
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
                            </span>
                            <span className="text-[10px] font-black text-rose-100 uppercase tracking-[0.2em]">Live Experience</span>
                        </div>
                        <h2 className="text-xl font-black text-white leading-tight tracking-tight uppercase">
                            {event?.name || "Sunday Celebration"}
                        </h2>
                        <p className="text-rose-100/80 text-xs font-medium">Join thousands in worship and word now.</p>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-md border border-white/20 flex items-center justify-center group-hover:bg-white transition-colors transform group-hover:scale-110 duration-300">
                            <Play className="w-5 h-5 text-white group-hover:text-rose-600 fill-current" />
                        </div>
                    </div>
                </div>

                {/* Interactive Highlight */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-white/10 pointer-events-none" />
            </Link>
        </div>
    );
}
