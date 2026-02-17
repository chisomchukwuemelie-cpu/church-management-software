
"use client";

import { useEffect, useState } from "react";
import { getFeedback, updateFeedbackStatus } from "@/app/actions/communications";
import { format } from "date-fns";
import { MessageSquare, Check, X, Clock } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";

export default function FeedbackList() {
    const [feedback, setFeedback] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const loadFeedback = async () => {
        setLoading(true);
        const data = await getFeedback();
        setFeedback(data);
        setLoading(false);
    };

    useEffect(() => {
        loadFeedback();
    }, []);

    const handleStatusUpdate = async (id: string, status: string) => {
        const res = await updateFeedbackStatus(id, status);
        if (res.success) {
            toast.success("Status updated");
            // Optimistic update
            setFeedback(prev => prev.map(f => f.id === id ? { ...f, status } : f));
        } else {
            toast.error("Failed to update status");
        }
    };

    if (loading) {
        return (
            <div className="space-y-4">
                {[1, 2, 3].map(i => <Skeleton key={i} className="h-20 w-full rounded-xl" />)}
            </div>
        );
    }

    if (feedback.length === 0) {
        return (
            <div className="p-12 text-center text-slate-400 border border-dashed border-slate-200 rounded-2xl">
                <MessageSquare className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>No feedback received yet.</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {feedback.map((item) => (
                <div key={item.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4 items-start">
                    <div className="flex-shrink-0">
                        <Avatar className="h-10 w-10 border border-slate-100">
                            <AvatarImage src={item.member?.avatar} />
                            <AvatarFallback className="bg-slate-100 text-slate-500">
                                {item.member?.firstName?.[0] || "?"}
                            </AvatarFallback>
                        </Avatar>
                    </div>
                    <div className="flex-grow">
                        <div className="flex justify-between items-start">
                            <div>
                                <h4 className="font-bold text-slate-900">
                                    {item.isAnonymous ? "Anonymous Member" : `${item.member?.firstName} ${item.member?.lastName}`}
                                </h4>
                                <p className="text-xs text-slate-400">
                                    {format(new Date(item.createdAt), "PPP p")} •
                                    <span className="ml-1 uppercase text-[10px] font-bold bg-slate-100 px-1.5 py-0.5 rounded text-slate-500">
                                        {item.category}
                                    </span>
                                </p>
                            </div>
                            <StatusBadge status={item.status} />
                        </div>
                        <p className="mt-2 text-slate-600 text-sm whitespace-pre-wrap">{item.content}</p>

                        {/* Actions */}
                        {item.status === 'PENDING' && (
                            <div className="flex gap-2 mt-3">
                                <button
                                    onClick={() => handleStatusUpdate(item.id, 'REVIEWED')}
                                    className="flex items-center gap-1 px-3 py-1.5 bg-indigo-50 text-indigo-700 text-xs font-bold rounded-lg hover:bg-indigo-100 transition-colors"
                                >
                                    <Check className="w-3 h-3" /> Mark Reviewed
                                </button>
                                <button
                                    onClick={() => handleStatusUpdate(item.id, 'RESOLVED')}
                                    className="flex items-center gap-1 px-3 py-1.5 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-lg hover:bg-emerald-100 transition-colors"
                                >
                                    <Check className="w-3 h-3" /> Mark Resolved
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            ))}
        </div>
    );
}

function StatusBadge({ status }: { status: string }) {
    const styles: any = {
        PENDING: "bg-amber-50 text-amber-700 border-amber-200",
        REVIEWED: "bg-blue-50 text-blue-700 border-blue-200",
        RESOLVED: "bg-emerald-50 text-emerald-700 border-emerald-200",
    };

    return (
        <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold border ${styles[status] || styles.PENDING} flex items-center gap-1`}>
            {status === 'PENDING' && <Clock className="w-3 h-3" />}
            {status}
        </span>
    );
}
