"use client";

import { useState, useEffect } from "react";
import { getPendingFollowups, markFollowUpComplete } from "@/app/actions/followup";
import { CheckCircle, Phone, MessageCircle, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";

export default function PendingFollowUps() {
    const [followups, setFollowups] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const load = async () => {
        setLoading(true);
        const data = await getPendingFollowups();
        setFollowups(data);
        setLoading(false);
    };

    useEffect(() => {
        load();
    }, []);

    const handleComplete = async (id: string, name: string) => {
        const res = await markFollowUpComplete(id);
        if (res.success) {
            toast.success(`Follow-up completed for ${name}!`);
            load();
        } else {
            toast.error("Failed to mark complete.");
        }
    };

    if (loading) return <div className="space-y-3"><Skeleton className="h-16 w-full rounded-xl" /><Skeleton className="h-16 w-full rounded-xl" /></div>;

    if (followups.length === 0) return (
        <div className="text-center py-10 bg-slate-50 border border-slate-100 rounded-2xl">
            <CheckCircle className="w-10 h-10 mx-auto text-slate-300 mb-3" />
            <p className="font-bold text-slate-500">All caught up!</p>
            <p className="text-xs text-slate-400">No members require immediate pastoral care.</p>
        </div>
    );

    return (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col">
            <h3 className="font-bold text-foreground mb-4 flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-amber-500" />
                Urgent Care Required
            </h3>
            <div className="flex-1 overflow-y-auto pr-2 space-y-3 max-h-[400px]">
                {followups.map(f => (
                    <div key={f.id} className="p-4 bg-amber-50/50 border border-amber-100 rounded-xl group hover:shadow-md transition-all">
                        <div className="flex justify-between items-start mb-2">
                            <h4 className="font-bold text-foreground">{(f.member as any).firstName} {(f.member as any).lastName}</h4>
                            <span className="px-2 py-0.5 bg-amber-100 text-amber-700 text-[10px] font-bold uppercase rounded-full tracking-wide">
                                {f.type}
                            </span>
                        </div>
                        <p className="text-xs text-slate-600 font-medium mb-1 line-clamp-2">
                            {f.notes || "System flagged for follow-up"}
                        </p>
                        <p className="text-[10px] text-slate-400 mb-4 uppercase font-bold tracking-widest">
                            Flagged {formatDistanceToNow(new Date(f.createdAt))} ago
                        </p>
                        
                        <div className="flex gap-2">
                            <button
                                onClick={() => handleComplete(f.id, (f.member as any).firstName)}
                                className="flex-1 py-2 bg-slate-900 hover:bg-slate-800 text-white text-[10px] uppercase tracking-widest font-black rounded-lg transition-all flex items-center justify-center gap-2"
                            >
                                <CheckCircle className="w-3 h-3" />
                                Resolve
                            </button>
                            <a 
                                href={`tel:${(f.member as any).phone}`}
                                className="w-10 h-10 flex items-center justify-center bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100"
                            >
                                <Phone className="w-4 h-4" />
                            </a>
                            <a 
                                href={`https://wa.me/${((f.member as any).phone || "").replace(/\D/g,'')}`}
                                target="_blank"
                                rel="noreferrer"
                                className="w-10 h-10 flex items-center justify-center bg-emerald-50 text-emerald-600 rounded-lg hover:bg-emerald-100"
                            >
                                <MessageCircle className="w-4 h-4" />
                            </a>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
