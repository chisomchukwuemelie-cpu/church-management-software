"use client";

import { useState, useEffect } from "react";
import CheckInKiosk from "@/components/next-gen/CheckInKiosk";
import { getEventForCheckIn, getCheckedInKids, checkOutChild } from "@/app/actions/next-gen";
import { Loader2, Users, LogOut, Printer, Shield } from "lucide-react";
import { format } from "date-fns";

export default function CheckInPage() {
    const [event, setEvent] = useState<any>(null);
    const [checkedInKids, setCheckedInKids] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadSession();
    }, []);

    const loadSession = async () => {
        setLoading(true);
        const evt = await getEventForCheckIn();
        setEvent(evt);
        if (evt) {
            const kids = await getCheckedInKids(evt.id);
            setCheckedInKids(kids);
        }
        setLoading(false);
    };

    const handleRefresh = async () => {
        if (event) {
            const kids = await getCheckedInKids(event.id);
            setCheckedInKids(kids);
        }
    };

    const handleCheckOut = async (childId: string) => {
        if (!event) return;
        if (!confirm("Check out this child?")) return;

        await checkOutChild(childId, event.id);
        handleRefresh();
    };

    if (loading) return <div className="h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-indigo-600" /></div>;

    if (!event) return (
        <div className="p-12 text-center">
            <h2 className="text-xl font-bold text-slate-800">No Active Service Found</h2>
            <p className="text-slate-500">Please schedule an event in the Calendar first.</p>
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-50 p-6 lg:p-12 flex flex-col gap-8 animate-in fade-in duration-500">
            {/* Header */}
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight flex items-center gap-3">
                        <Shield className="w-8 h-8 text-indigo-600" />
                        Child Check-in
                    </h1>
                    <p className="text-slate-500 mt-1">
                        Active Session: <span className="font-bold text-indigo-600">{event.name}</span> • {format(new Date(event.date), "MMMM d, yyyy")}
                    </p>
                </div>
                <div className="bg-white px-6 py-3 rounded-2xl shadow-sm border border-slate-200 flex flex-col items-center">
                    <span className="text-3xl font-bold text-slate-900 leading-none">{checkedInKids.length}</span>
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Present</span>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                {/* Kiosk Area */}
                <div className="lg:col-span-2">
                    <CheckInKiosk eventId={event.id} onCheckIn={handleRefresh} />
                </div>

                {/* Live Roster */}
                <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden flex flex-col h-[600px]">
                    <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                        <h3 className="font-bold text-slate-800 flex items-center gap-2">
                            <Users className="w-4 h-4" /> Live Roster
                        </h3>
                    </div>

                    <div className="flex-1 overflow-y-auto p-2 space-y-2">
                        {checkedInKids.length === 0 ? (
                            <div className="h-full flex flex-col items-center justify-center text-slate-400 opacity-60">
                                <Users className="w-12 h-12 mb-2" />
                                <p className="text-sm">Waiting for arrivals...</p>
                            </div>
                        ) : (
                            checkedInKids.map((record) => (
                                <div key={record.member.id} className="p-3 rounded-xl border border-slate-100 bg-slate-50 flex justify-between items-center group hover:border-indigo-200 transition-all">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-xs">
                                            {record.member.firstName[0]}
                                        </div>
                                        <div>
                                            <p className="font-bold text-slate-900 text-sm">{record.member.firstName} {record.member.lastName}</p>
                                            <p className="text-[10px] text-slate-500 uppercase tracking-wide">
                                                In: {record.member.household?.name || "Guest"}
                                            </p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => handleCheckOut(record.member.id)}
                                        className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                                        title="Check Out"
                                    >
                                        <LogOut className="w-4 h-4" />
                                    </button>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
