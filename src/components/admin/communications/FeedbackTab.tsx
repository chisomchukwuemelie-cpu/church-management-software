"use client";

import { useState, useEffect, useTransition } from "react";
import { MessageSquare, Search, Filter, CheckCircle, Clock, User, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { getFeedback, updateFeedbackStatus } from "@/app/actions/communications";
import { toast } from "sonner";

export default function FeedbackTab() {
    const [feedbackItems, setFeedbackItems] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState("PENDING");
    const [isPending, startTransition] = useTransition();

    // Fetch data when filter changes
    useEffect(() => {
        loadData();
    }, [statusFilter]);

    async function loadData() {
        setLoading(true);
        try {
            const data = await getFeedback(statusFilter);
            setFeedbackItems(data);
        } catch (error) {
            toast.error("Failed to load feedback");
        } finally {
            setLoading(false);
        }
    }

    function handleResolve(id: string) {
        startTransition(async () => {
            const result = await updateFeedbackStatus(id, "RESOLVED");
            if (result.success) {
                toast.success("Feedback marked as resolved");
                loadData();
            } else {
                toast.error("Failed to update status");
            }
        });
    }

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            {/* Filter Bar */}
            <div className="flex items-center gap-4">
                <div className="flex bg-slate-100 p-1 rounded-lg">
                    <button
                        onClick={() => setStatusFilter("PENDING")}
                        className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all ${statusFilter === "PENDING" ? "bg-white text-foreground shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
                    >
                        Pending
                    </button>
                    <button
                        onClick={() => setStatusFilter("RESOLVED")}
                        className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all ${statusFilter === "RESOLVED" ? "bg-white text-foreground shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
                    >
                        Resolved
                    </button>
                </div>
            </div>

            {/* List View */}
            {loading ? (
                <div className="flex justify-center p-12"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>
            ) : feedbackItems.length === 0 ? (
                <div className="text-center p-12 bg-slate-50 rounded-xl border border-slate-100 border-dashed">
                    <MessageSquare className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                    <h3 className="text-foreground font-medium">No {statusFilter.toLowerCase()} feedback</h3>
                    <p className="text-slate-500 text-sm">Check back later for new submissions.</p>
                </div>
            ) : (
                <div className="grid gap-3">
                    {feedbackItems.map((item) => (
                        <div key={item.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:border-primary/20 transition-all">
                            <div className="flex justify-between items-start mb-2">
                                <div className="flex items-center gap-2">
                                    <span className={`px-2 py-0.5 text-xs font-bold rounded-full uppercase ${item.category === 'URGENT' ? 'bg-rose-50 text-rose-700' :
                                            'bg-slate-100 text-slate-600'
                                        }`}>
                                        {item.category}
                                    </span>
                                    <span className="text-xs text-slate-400 flex items-center gap-1">
                                        <Clock className="w-3 h-3" /> {format(new Date(item.createdAt), "MMM d, h:mm a")}
                                    </span>
                                </div>
                                {statusFilter === "PENDING" && (
                                    <button
                                        onClick={() => handleResolve(item.id)}
                                        disabled={isPending}
                                        className="text-emerald-600 hover:text-emerald-700 text-xs font-medium flex items-center gap-1 bg-emerald-50 px-2 py-1 rounded-md hover:bg-emerald-100 transition-colors"
                                    >
                                        <CheckCircle className="w-3 h-3" /> Resolve
                                    </button>
                                )}
                            </div>

                            <p className="text-foreground text-sm leading-relaxed mb-3">{item.content}</p>

                            <div className="flex items-center gap-2 text-xs text-slate-500 border-t border-slate-50 pt-2">
                                <User className="w-3 h-3" />
                                {item.isAnonymous ? (
                                    <span className="italic">Anonymous Member</span>
                                ) : (
                                    <span className="font-medium text-slate-700">
                                        {item.member ? `${item.member.firstName} ${item.member.lastName}` : "Unknown Member"}
                                    </span>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
