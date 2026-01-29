"use client";

import { useState, useEffect } from "react";
import CheckInKiosk from "@/components/next-gen/CheckInKiosk";
import ActiveRoster from "@/components/next-gen/ActiveRoster";
import { getEventForCheckIn } from "@/app/actions/next-gen";
import { Loader2 } from "lucide-react";

export default function NextGenPage() {
    const [event, setEvent] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [refreshTrigger, setRefreshTrigger] = useState(0);

    useEffect(() => {
        // Initialize Check-in Session
        getEventForCheckIn().then(evt => {
            setEvent(evt);
            setLoading(false);
        });
    }, []);

    if (loading) {
        return <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-indigo-600" /></div>;
    }

    if (!event) {
        return <div className="p-8 text-center">Failed to initialize Check-in Session. Please try again.</div>;
    }

    return (
        <div className="p-6 max-w-[1600px] mx-auto min-h-screen space-y-8">
            <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900">Next Gen Check-in</h1>
                    <p className="text-slate-500 mt-1">
                        Active Session: <span className="font-semibold text-indigo-600">{event.name}</span>
                    </p>
                </div>
                <div className="text-sm text-slate-400">
                    Date: {new Date().toLocaleDateString()}
                </div>
            </header>

            <div className="grid lg:grid-cols-3 gap-8">
                {/* Kiosk Area - Bigger */}
                <div className="lg:col-span-2">
                    <CheckInKiosk
                        eventId={event.id}
                        onCheckIn={() => setRefreshTrigger(prev => prev + 1)}
                    />
                </div>

                {/* Sidebar Roster */}
                <div className="lg:col-span-1">
                    <ActiveRoster
                        eventId={event.id}
                        refreshTrigger={refreshTrigger}
                    />
                </div>
            </div>
        </div>
    );
}
