"use client";

import { HandHelping, ArrowLeft, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export default function VolunteerPage() {
    const [applied, setApplied] = useState<number[]>([]);

    const handleApply = (index: number, role: string) => {
        if (!applied.includes(index)) {
            setApplied(prev => [...prev, index]);
            toast.success("Application Sent!", {
                description: `We've received your interest for: ${role}`
            });
        }
    };

    return (
        <div className="max-w-md mx-auto min-h-screen bg-[#020617] text-slate-200 p-6">
            <Link href="/app" className="flex items-center gap-2 text-indigo-400 mb-8">
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Today</span>
            </Link>
            <div className="space-y-6">
                <div className="p-4 bg-indigo-500/10 text-indigo-400 rounded-full w-fit">
                    <HandHelping className="h-12 w-12" />
                </div>
                <div>
                    <h1 className="text-3xl font-bold text-white">Serve</h1>
                    <p className="text-slate-400 mt-2">Find your place to serve in the house of God.</p>
                </div>

                <div className="pt-4 space-y-4">
                    <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">Open Opportunities</h3>
                    {[
                        { role: "Greeters Team", need: "3 People", time: "Sundays 8:30 AM" },
                        { role: "Kids Ministry", need: "2 Teachers", time: "Sundays 9:00 AM" },
                        { role: "Media Team", need: "1 Camera Op", time: "Rotating Schedule" },
                    ].map((v, i) => (
                        <div key={i} className="flex items-center justify-between p-5 bg-slate-900/50 border border-slate-800 rounded-2xl group active:scale-[0.98] transition-all">
                            <div>
                                <h3 className="font-bold text-white">{v.role}</h3>
                                <p className="text-xs text-indigo-400 mt-1">{v.need} Needed • {v.time}</p>
                            </div>
                            <button
                                onClick={() => handleApply(i, v.role)}
                                disabled={applied.includes(i)}
                                className={cn(
                                    "px-4 py-2 text-xs font-bold rounded-xl transition-all flex items-center gap-2",
                                    applied.includes(i)
                                        ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                                        : "bg-slate-800 hover:bg-indigo-600 text-white"
                                )}
                            >
                                {applied.includes(i) ? (
                                    <>
                                        <CheckCircle2 className="h-3 w-3" /> Applied
                                    </>
                                ) : "Apply"}
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
