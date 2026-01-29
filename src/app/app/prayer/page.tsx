"use client";

import { useEffect, useState } from "react";
import { getPrayerRequests, createPrayerRequest, prayForRequest } from "@/app/actions/community";
import { Heart, Plus, Sparkles, User, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";

export default function PrayerPage() {
    const [requests, setRequests] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [newRequest, setNewRequest] = useState("");
    const [isAnonymous, setIsAnonymous] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        loadRequests();
    }, []);

    const loadRequests = async () => {
        const res = await getPrayerRequests();
        setRequests(res);
        setLoading(false);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        const res = await createPrayerRequest(newRequest, isAnonymous);
        if (res.success) {
            toast.success("Prayer request shared");
            setNewRequest("");
            setShowForm(false);
            loadRequests();
        } else {
            toast.error("Failed to share request");
        }
        setSubmitting(false);
    };

    const handlePray = async (id: string) => {
        // Optimistic update
        setRequests(prev => prev.map(r => r.id === id ? { ...r, prayedCount: r.prayedCount + 1 } : r));
        toast.success("You prayed for this request 🙏");
        await prayForRequest(id);
    };

    return (
        <div className="p-4 space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-xl font-bold text-white">Prayer Wall</h1>
                <button
                    onClick={() => setShowForm(!showForm)}
                    className="p-2 bg-indigo-600 rounded-full text-white shadow-lg shadow-indigo-500/30"
                >
                    <Plus className="w-5 h-5" />
                </button>
            </div>

            {showForm && (
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 animate-in slide-in-from-top-4">
                    <form onSubmit={handleSubmit} className="space-y-3">
                        <textarea
                            value={newRequest}
                            onChange={(e) => setNewRequest(e.target.value)}
                            placeholder="Share your prayer request..."
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm text-white focus:border-indigo-500 outline-none h-24 resize-none"
                        />
                        <div className="flex items-center justify-between">
                            <label className="flex items-center gap-2 text-xs text-slate-400">
                                <input
                                    type="checkbox"
                                    checked={isAnonymous}
                                    onChange={(e) => setIsAnonymous(e.target.checked)}
                                    className="rounded border-slate-700 bg-slate-800"
                                />
                                Post Anonymously
                            </label>
                            <button
                                disabled={submitting || !newRequest.trim()}
                                className="px-4 py-1.5 bg-white text-slate-900 text-xs font-bold rounded-lg"
                            >
                                {submitting ? "Posting..." : "Share"}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="space-y-4">
                {loading ? (
                    <div className="text-center py-12"><Loader2 className="w-6 h-6 animate-spin mx-auto text-indigo-500" /></div>
                ) : requests.map(req => (
                    <div key={req.id} className="bg-slate-900/50 border border-white/5 p-5 rounded-2xl relative overflow-hidden group">
                        <div className="flex items-start justify-between mb-3">
                            <div className="flex items-center gap-2">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${req.isAnonymous ? "bg-slate-800" : "bg-indigo-500/20 text-indigo-400"}`}>
                                    {req.isAnonymous ? <User className="w-4 h-4 text-slate-500" /> : <span className="text-xs font-bold">JD</span>}
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-slate-200">{req.isAnonymous ? "Anonymous" : "Member"}</p>
                                    <p className="text-[10px] text-slate-500">{format(new Date(req.createdAt), "MMM d, h:mm a")}</p>
                                </div>
                            </div>
                        </div>
                        <p className="text-slate-300 text-sm leading-relaxed mb-4">
                            {req.content}
                        </p>
                        <button
                            onClick={() => handlePray(req.id)}
                            className="flex items-center gap-2 text-xs font-bold text-indigo-400 hover:text-indigo-300 transition-colors bg-indigo-500/10 px-3 py-1.5 rounded-lg w-fit"
                        >
                            <Sparkles className="w-3 h-3" />
                            {req.prayedCount > 0 ? `${req.prayedCount} prayed` : "Pray for this"}
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}
