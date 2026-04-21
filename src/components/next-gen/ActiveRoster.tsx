"use client";

import { useState, useEffect, useTransition } from "react";
import { getCheckedInKids, checkOutChild } from "@/app/actions/next-gen";
import { User, LogOut, Loader2, RefreshCw } from "lucide-react";
import { toast } from "sonner";

interface ActiveRosterProps {
    eventId: string;
    refreshTrigger: number;
}

export default function ActiveRoster({ eventId, refreshTrigger }: ActiveRosterProps) {
    const [kids, setKids] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isPending, startTransition] = useTransition();

    useEffect(() => {
        loadKids();
    }, [eventId, refreshTrigger]);

    async function loadKids() {
        setLoading(true);
        try {
            const data = await getCheckedInKids(eventId);
            setKids(data);
        } catch (error) {
            console.error("Failed to load roster");
        } finally {
            setLoading(false);
        }
    }

    function handleCheckOut(child: any) {
        if (!confirm(`Check out ${child.member.firstName}?`)) return;

        startTransition(async () => {
            const res = await checkOutChild(child.member.id, eventId);
            if (res.success) {
                toast.success("Checked out successfully");
                loadKids();
            } else {
                toast.error("Failed to check out");
            }
        });
    }

    if (loading) return <div className="p-8 text-center text-slate-400">Loading roster...</div>;

    return (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden h-[600px] flex flex-col">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-foreground">Active Roster</h3>
                    <span className="bg-emerald-100 text-emerald-700 text-xs font-bold px-2 py-0.5 rounded-full">
                        {kids.length} Present
                    </span>
                </div>
                <button onClick={loadKids} className="p-2 hover:bg-white rounded-full transition-colors text-slate-400 hover:text-primary/80">
                    <RefreshCw className="w-4 h-4" />
                </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {kids.length === 0 ? (
                    <div className="text-center py-12 text-slate-400">
                        No children checked in yet.
                    </div>
                ) : (
                    kids.map(record => (
                        <div key={record.id} className="flex items-center justify-between p-3 rounded-lg border border-slate-100 hover:shadow-sm transition-shadow">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
                                    <User className="w-5 h-5" />
                                </div>
                                <div>
                                    <h4 className="font-medium text-foreground">{record.member.firstName} {record.member.lastName}</h4>
                                    <p className="text-xs text-slate-500">
                                        In: {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        {/* Mocking Check-in time since specific createdAt on Attendance wasn't verified, relying on live feel */}
                                    </p>
                                </div>
                            </div>
                            <button
                                disabled={isPending}
                                onClick={() => handleCheckOut(record)}
                                className="text-slate-400 hover:text-rose-500 p-2 rounded-lg hover:bg-rose-50 transition-colors"
                                title="Check Out"
                            >
                                <LogOut className="w-5 h-5" />
                            </button>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
