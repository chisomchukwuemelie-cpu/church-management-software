"use client";

import { Zap, ArrowLeft, Clock, MapPin, CheckCircle2, XCircle, Loader2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { getMyAssignments, respondToAssignment } from "@/app/actions/member-hub";
import { format } from "date-fns";

export default function RosterPage() {
    const [assignments, setAssignments] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadAssignments();
    }, []);

    const loadAssignments = async () => {
        const res = await getMyAssignments();
        if (res.success && res.data) {
            setAssignments(res.data);
        }
        setLoading(false);
    };

    const handleAction = async (id: string, action: "CONFIRMED" | "DECLINED") => {
        // Optimistic update
        setAssignments(prev => prev.map(a =>
            a.id === id ? { ...a, status: action } : a
        ));

        const res = await respondToAssignment(id, action);
        if (res.success) {
            if (action === "CONFIRMED") {
                toast.success("Assignment Confirmed!", {
                    description: "See you there! Thanks for serving."
                });
            } else {
                toast.info("Assignment Declined", {
                    description: "We'll let the team lead know."
                });
            }
        } else {
            toast.error(res.error || "Something went wrong");
            loadAssignments(); // Revert on failure
        }
    };

    return (
        <div className="max-w-md mx-auto min-h-screen bg-[#020617] text-slate-200 p-6 pb-24">
            <Link href="/app" className="flex items-center gap-2 text-primary mb-8">
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Today</span>
            </Link>

            <div className="space-y-8">
                <div>
                    <h1 className="text-3xl font-bold text-white">My Roster</h1>
                    <p className="text-slate-500 text-sm mt-1">Your upcoming volunteer assignments.</p>
                </div>

                <div className="space-y-4">
                    {loading ? (
                        <div className="text-center py-12">
                            <Loader2 className="w-6 h-6 animate-spin mx-auto text-primary" />
                        </div>
                    ) : assignments.length === 0 ? (
                        <div className="text-center py-12 opacity-50">
                            <Zap className="h-12 w-12 mx-auto mb-4 text-slate-600" />
                            <p className="text-slate-400">No upcoming assignments</p>
                        </div>
                    ) : (
                        assignments.map((r) => (
                            <div key={r.id} className={cn(
                                "p-5 border rounded-3xl space-y-4 relative overflow-hidden transition-all",
                                r.status === "DECLINED" ? "bg-slate-900/10 border-slate-800 opacity-60 grayscale" : "bg-slate-900/50 border-slate-800"
                            )}>
                                {r.status === "CONFIRMED" && (
                                    <div className="absolute top-0 right-0 p-3">
                                        <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                                    </div>
                                )}
                                {r.status === "DECLINED" && (
                                    <div className="absolute top-0 right-0 p-3">
                                        <XCircle className="h-5 w-5 text-slate-500" />
                                    </div>
                                )}

                                <div className="flex items-center gap-4">
                                    <div className="h-14 w-14 bg-slate-950 border border-slate-800 rounded-2xl flex flex-col items-center justify-center">
                                        <span className="text-[10px] font-bold text-primary uppercase">
                                            {r.event?.date ? format(new Date(r.event.date), "MMM") : "—"}
                                        </span>
                                        <span className="text-xl font-bold text-white leading-none">
                                            {r.event?.date ? format(new Date(r.event.date), "dd") : "—"}
                                        </span>
                                    </div>
                                    <div className="flex-1">
                                        <h3 className="font-bold text-white mb-1">{r.role}</h3>
                                        <div className="flex flex-col gap-1">
                                            <span className="text-xs text-slate-500 flex items-center gap-1.5">
                                                <Clock className="h-3 w-3" />
                                                {r.event?.date ? format(new Date(r.event.date), "hh:mm a") : "TBD"}
                                            </span>
                                            <span className="text-xs text-slate-500 flex items-center gap-1.5">
                                                <MapPin className="h-3 w-3" /> {r.event?.location || "Main Hall"}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex gap-3">
                                    {r.status === "PENDING" ? (
                                        <>
                                            <button
                                                onClick={() => handleAction(r.id, "CONFIRMED")}
                                                className="flex-1 py-2.5 bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold rounded-xl active:scale-95 transition-all"
                                            >
                                                Confirm
                                            </button>
                                            <button
                                                onClick={() => handleAction(r.id, "DECLINED")}
                                                className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-400 text-xs font-bold rounded-xl active:scale-95 transition-all"
                                            >
                                                Decline
                                            </button>
                                        </>
                                    ) : (
                                        <div className="w-full py-2.5 bg-slate-950/50 text-slate-500 text-xs font-bold rounded-xl text-center italic border border-slate-800/50">
                                            {r.status === "CONFIRMED" ? "You are confirmed for this." : "You declined this request."}
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}
