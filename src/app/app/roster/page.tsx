"use client";

import { Zap, ArrowLeft, Clock, MapPin, CheckCircle2, XCircle } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export default function RosterPage() {
    const [assignments, setAssignments] = useState([
        { id: 1, role: "PA / Sound Engineer", date: "Feb 02", day: "02", month: "Feb", time: "08:30 AM", status: "Confirmed" },
        { id: 2, role: "Greeter", date: "Feb 09", day: "09", month: "Feb", time: "09:00 AM", status: "Pending" },
    ]);

    const handleAction = (id: number, action: 'Confirmed' | 'Declined') => {
        setAssignments(prev => prev.map(a =>
            a.id === id ? { ...a, status: action } : a
        ));

        if (action === 'Confirmed') {
            toast.success("Assignment Confirmed!", {
                description: "See you there! Thanks for serving."
            });
        } else {
            toast.info("Assignment Declined", {
                description: "We'll let the team lead know."
            });
        }
    };

    return (
        <div className="max-w-md mx-auto min-h-screen bg-[#020617] text-slate-200 p-6 pb-24">
            <Link href="/app" className="flex items-center gap-2 text-indigo-400 mb-8">
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Today</span>
            </Link>

            <div className="space-y-8">
                <div>
                    <h1 className="text-3xl font-bold text-white">My Roster</h1>
                    <p className="text-slate-500 text-sm mt-1">Your upcoming volunteer assignments.</p>
                </div>

                <div className="space-y-4">
                    {assignments.map((r) => (
                        <div key={r.id} className={cn(
                            "p-5 border rounded-3xl space-y-4 relative overflow-hidden transition-all",
                            r.status === 'Declined' ? "bg-slate-900/10 border-slate-800 opacity-60 grayscale" : "bg-slate-900/50 border-slate-800"
                        )}>
                            {r.status === "Confirmed" && (
                                <div className="absolute top-0 right-0 p-3">
                                    <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                                </div>
                            )}
                            {r.status === "Declined" && (
                                <div className="absolute top-0 right-0 p-3">
                                    <XCircle className="h-5 w-5 text-slate-500" />
                                </div>
                            )}

                            <div className="flex items-center gap-4">
                                <div className="h-14 w-14 bg-slate-950 border border-slate-800 rounded-2xl flex flex-col items-center justify-center">
                                    <span className="text-[10px] font-bold text-indigo-400 uppercase">{r.month}</span>
                                    <span className="text-xl font-bold text-white leading-none">{r.day}</span>
                                </div>
                                <div className="flex-1">
                                    <h3 className="font-bold text-white mb-1">{r.role}</h3>
                                    <div className="flex flex-col gap-1">
                                        <span className="text-xs text-slate-500 flex items-center gap-1.5"><Clock className="h-3 w-3" /> {r.time}</span>
                                        <span className="text-xs text-slate-500 flex items-center gap-1.5"><MapPin className="h-3 w-3" /> Main Hall</span>
                                    </div>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex gap-3">
                                {r.status === "Pending" ? (
                                    <>
                                        <button
                                            onClick={() => handleAction(r.id, 'Confirmed')}
                                            className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl active:scale-95 transition-all"
                                        >
                                            Confirm
                                        </button>
                                        <button
                                            onClick={() => handleAction(r.id, 'Declined')}
                                            className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-400 text-xs font-bold rounded-xl active:scale-95 transition-all"
                                        >
                                            Decline
                                        </button>
                                    </>
                                ) : (
                                    <div className="w-full py-2.5 bg-slate-950/50 text-slate-500 text-xs font-bold rounded-xl text-center italic border border-slate-800/50">
                                        {r.status === 'Confirmed' ? 'You are confirmed for this.' : 'You declined this request.'}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
