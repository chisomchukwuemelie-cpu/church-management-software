"use client";

import { Check, X, Clock, MapPin, Loader2 } from "lucide-react";
import { updateEventStatus } from "@/app/actions/events";
import { toast } from "sonner";
import { format } from "date-fns";
import { useState } from "react";

interface PendingRequestsListProps {
    requests: any[];
}

export default function PendingRequestsList({ requests }: PendingRequestsListProps) {
    const [processingId, setProcessingId] = useState<string | null>(null);

    const handleAction = async (id: string, action: "APPROVED" | "REJECTED") => {
        setProcessingId(id);
        const result = await updateEventStatus(id, action);

        if (result.success) {
            toast.success(`Event ${action.toLowerCase()} successfully`);
        } else {
            toast.error("Failed to update status");
        }
        setProcessingId(null);
    };

    if (requests.length === 0) return null;

    return (
        <div className="mb-8 animate-in fade-in slide-in-from-top-4 duration-500">
            <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-6 text-white">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-amber-700 dark:text-amber-500 flex items-center gap-2">
                        <Clock className="w-5 h-5" />
                        Pending Requests
                        <span className="bg-amber-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                            {requests.length}
                        </span>
                    </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {requests.map((req) => (
                        <div key={req.id} className="bg-white dark:bg-slate-900 border border-amber-100 dark:border-amber-900/30 p-4 rounded-xl shadow-sm">
                            <div className="flex justify-between items-start mb-2">
                                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                                    {req.type}
                                </span>
                                <span className="text-xs font-medium text-amber-600 bg-amber-50 dark:bg-amber-900/20 px-2 py-1 rounded-md">
                                    Pending
                                </span>
                            </div>

                            <h4 className="font-bold text-foreground dark:text-slate-100 text-lg mb-1">{req.name}</h4>

                            <div className="space-y-1 mb-4">
                                <div className="flex items-center gap-2 text-sm text-slate-500">
                                    <Clock className="w-3.5 h-3.5" />
                                    {format(new Date(req.date), "MMM d, yyyy • h:mm a")}
                                </div>
                                {req.location && (
                                    <div className="flex items-center gap-2 text-sm text-slate-500">
                                        <MapPin className="w-3.5 h-3.5" />
                                        {req.location}
                                    </div>
                                )}
                            </div>

                            {req.description && (
                                <p className="text-sm text-slate-600 dark:text-slate-400 mb-4 bg-slate-50 dark:bg-slate-800 p-2 rounded-lg">
                                    {req.description}
                                </p>
                            )}

                            <div className="flex gap-2 border-t border-slate-100 dark:border-slate-800 pt-3">
                                <button
                                    onClick={() => handleAction(req.id, "REJECTED")}
                                    disabled={processingId === req.id}
                                    className="flex-1 py-2 text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-900/30 rounded-lg transition-colors flex items-center justify-center gap-1"
                                >
                                    Reject
                                </button>
                                <button
                                    onClick={() => handleAction(req.id, "APPROVED")}
                                    disabled={processingId === req.id}
                                    className="flex-1 py-2 text-xs font-bold text-primary-foreground bg-primary hover:bg-primary/90 rounded-lg transition-colors flex items-center justify-center gap-1 shadow-sm"
                                >
                                    {processingId === req.id ? (
                                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                    ) : (
                                        <>
                                            <Check className="w-3.5 h-3.5" /> Approve
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
