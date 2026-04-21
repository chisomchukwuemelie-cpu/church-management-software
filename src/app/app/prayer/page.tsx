"use client";

import { useEffect, useState } from "react";
import { getPrayerRequests, createPrayerRequest, prayForRequest } from "@/app/actions/prayer";
import { Heart, Plus, Sparkles, User, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export default function PrayerPage() {
    const [view, setView] = useState<"PRAYER" | "PRAISE">("PRAYER");
    const [requests, setRequests] = useState<any[]>([]);
    const [praiseReports, setPraiseReports] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [newRequest, setNewRequest] = useState("");
    const [isAnonymous, setIsAnonymous] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        loadData();
    }, [view]);

    const loadData = async () => {
        setLoading(true);
        const result = await getPrayerRequests();
        // getPrayerRequests returns an array directly
        const all = Array.isArray(result) ? result as any[] : [];
        setRequests(all);
        // Praise feed: requests with many intercessions (5+ prayers = community testimony)
        setPraiseReports(all.filter((r: any) => r.prayedCount >= 5));
        setLoading(false);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        const res = await createPrayerRequest(newRequest, isAnonymous);
        if (res.success) {
            toast.success("Shared with the community");
            setNewRequest("");
            setShowForm(false);
            loadData();
        }
        setSubmitting(false);
    };

    const handlePray = async (id: string, isPraise: boolean = false) => {
        if (isPraise) {
            toast.success("Hallelujah! Celebrating with you! 🙌");
        } else {
            toast.success("You prayed for this request 🙏");
        }
        await prayForRequest(id);
        // Refresh local state
        setRequests(prev => prev.map(r => r.id === id ? { ...r, prayedCount: r.prayedCount + 1 } : r));
        setPraiseReports(prev => prev.map(r => r.id === id ? { ...r, prayedCount: r.prayedCount + 1 } : r));
    };

    return (
        <div className="p-4 safe-area-bottom">
            <div className="flex justify-between items-center mb-6">
                <div className="flex bg-slate-900/50 p-1 rounded-xl border border-white/5">
                    <button
                        onClick={() => setView("PRAYER")}
                        className={cn(
                            "px-4 py-1.5 text-xs font-black rounded-lg transition-all",
                            view === "PRAYER" ? "bg-primary text-primary-foreground shadow-lg" : "text-slate-500 hover:text-slate-300"
                        )}
                    >
                        Prayer Wall
                    </button>
                    <button
                        onClick={() => setView("PRAISE")}
                        className={cn(
                            "px-4 py-1.5 text-xs font-black rounded-lg transition-all",
                            view === "PRAISE" ? "bg-emerald-600 text-white shadow-lg" : "text-slate-500 hover:text-slate-300"
                        )}
                    >
                        Praise Feed
                    </button>
                </div>
                <button
                    onClick={() => setShowForm(!showForm)}
                    className="w-10 h-10 bg-white text-foreground rounded-full flex items-center justify-center shadow-xl active:scale-90 transition-transform"
                >
                    <Plus className="w-6 h-6" />
                </button>
            </div>

            {showForm && (
                <div className="bg-slate-900/80 backdrop-blur-xl border border-white/5 rounded-3xl p-6 mb-8 animate-in slide-in-from-top-4 duration-300">
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <textarea
                            value={newRequest}
                            onChange={(e) => setNewRequest(e.target.value)}
                            placeholder={view === "PRAYER" ? "What are we praying for today?" : "Share your testimony..."}
                            className="w-full bg-slate-950/50 border border-slate-800 rounded-2xl p-4 text-sm text-white focus:border-primary outline-none h-32 resize-none transition-colors"
                        />
                        <div className="flex items-center justify-between">
                            <label className="flex items-center gap-2 text-xs text-slate-500 font-medium cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={isAnonymous}
                                    onChange={(e) => setIsAnonymous(e.target.checked)}
                                    className="w-4 h-4 rounded border-slate-700 bg-slate-800 text-primary focus:ring-offset-slate-900"
                                />
                                Post Anonymously
                            </label>
                            <button
                                disabled={submitting || !newRequest.trim()}
                                className="px-6 py-2 bg-primary hover:bg-primary/90 disabled:opacity-50 text-primary-foreground text-xs font-black rounded-xl transition-all shadow-lg shadow-indigo-900/20"
                            >
                                {submitting ? "Sharing..." : "Post to Wall"}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="space-y-4 pb-20">
                {loading ? (
                    <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary/50" /></div>
                ) : (view === "PRAYER" ? requests : praiseReports).length === 0 ? (
                    <div className="text-center py-20 space-y-4 opacity-40">
                        <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mx-auto">
                            <Sparkles className="w-8 h-8" />
                        </div>
                        <p className="text-sm font-bold">No {view.toLowerCase()}s yet.</p>
                    </div>
                ) : (view === "PRAYER" ? requests : praiseReports).map(req => (
                    <div key={req.id} className="relative bg-slate-900/40 backdrop-blur-lg border border-white/5 p-6 rounded-[2rem] overflow-hidden group hover:bg-slate-800/60 transition-all">
                        {view === "PRAISE" && (
                            <div className="absolute -top-4 -right-4 w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl text-white" />
                        )}

                        <div className="flex items-center gap-3 mb-4">
                            <div className={cn(
                                "w-10 h-10 rounded-2xl flex items-center justify-center font-black text-xs shadow-inner",
                                req.isAnonymous ? "bg-slate-800 text-slate-500" : (view === "PRAISE" ? "bg-emerald-500/20 text-emerald-400" : "bg-primary/20 text-primary")
                            )}>
                                {req.isAnonymous ? <User className="w-5 h-5" /> : (req.sender?.firstName?.[0] || <User className="w-5 h-5" />)}
                            </div>
                            <div>
                                <h4 className="text-sm font-black text-slate-200">
                                    {req.isAnonymous ? "Anonymous Member" : (req.sender?.firstName || "Community Member")}
                                </h4>
                                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                                    {format(new Date(req.createdAt), "MMM d, h:mm a")}
                                </p>
                            </div>
                        </div>

                        <p className="text-slate-300 text-sm leading-relaxed mb-6">
                            {req.content}
                        </p>

                        <button
                            onClick={() => handlePray(req.id, view === "PRAISE")}
                            className={cn(
                                "flex items-center gap-2 py-2 px-4 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all active:scale-95 border",
                                view === "PRAISE"
                                    ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20 shadow-lg shadow-emerald-900/10"
                                    : "bg-primary/10 text-primary border-primary/20 hover:bg-primary/90/20 shadow-lg shadow-indigo-900/10"
                            )}
                        >
                            {view === "PRAISE" ? (
                                <><Sparkles className="w-3.5 h-3.5" /> Hallelujah ({req.prayedCount})</>
                            ) : (
                                <><Heart className="w-3.5 h-3.5" /> Amen ({req.prayedCount})</>
                            )}
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}
