"use client";

import { useState, useEffect, useTransition } from "react";
import { Plus, Search, Megaphone, Calendar, Users, Loader2, Trash2 } from "lucide-react";
import { format } from "date-fns";
import { createAnnouncement, getAnnouncements } from "@/app/actions/communications";
import { toast } from "sonner";

export default function AnnouncementsTab() {
    const [announcements, setAnnouncements] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [isPending, startTransition] = useTransition();

    // Form Stats
    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [scope, setScope] = useState("GLOBAL");

    // Fetch data on mount
    useEffect(() => {
        loadData();
    }, []);

    async function loadData() {
        setLoading(true);
        try {
            const data = await getAnnouncements();
            setAnnouncements(data);
        } catch (error) {
            toast.error("Failed to load announcements");
        } finally {
            setLoading(false);
        }
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        startTransition(async () => {
            const result = await createAnnouncement({
                title,
                content,
                scope,
                // expiresAt: // Optional, maybe add later if UI demands it
                authorId: "admin" // Hardcoded for now
            });

            if (result.success) {
                toast.success("Announcement broadcasted");
                setIsCreateOpen(false);
                setTitle("");
                setContent("");
                setScope("GLOBAL");
                loadData();
            } else {
                toast.error("Failed to create announcement");
            }
        });
    }

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            {/* Action Bar */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="relative w-full sm:w-72">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                        className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                        placeholder="Search announcements..."
                    />
                </div>
                <button
                    onClick={() => setIsCreateOpen(true)}
                    className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors"
                >
                    <Plus className="w-4 h-4" />
                    New Announcement
                </button>
            </div>

            {/* List View */}
            {loading ? (
                <div className="flex justify-center p-12"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>
            ) : announcements.length === 0 ? (
                <div className="text-center p-12 bg-slate-50 rounded-xl border border-slate-100 border-dashed">
                    <Megaphone className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                    <h3 className="text-slate-900 font-medium">No active announcements</h3>
                    <p className="text-slate-500 text-sm">Create a new announcement to broadcast to the church.</p>
                </div>
            ) : (
                <div className="grid gap-4">
                    {announcements.map((item) => (
                        <div key={item.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                            <div className="flex justify-between items-start mb-2">
                                <div className="space-y-1">
                                    <div className="flex items-center gap-2">
                                        <h4 className="font-semibold text-slate-900 text-lg">{item.title}</h4>
                                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${item.scope === 'GLOBAL' ? 'bg-blue-50 text-blue-700 border-blue-100' :
                                                item.scope === 'LEADERS' ? 'bg-purple-50 text-purple-700 border-purple-100' :
                                                    'bg-slate-100 text-slate-600 border-slate-200'
                                            }`}>
                                            {item.scope}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-3 text-xs text-slate-500">
                                        <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {format(new Date(item.createdAt), "MMM d, yyyy")}</span>
                                        {item.expiresAt && <span className="flex items-center gap-1 text-rose-500"><Loader2 className="w-3 h-3" /> Expires {format(new Date(item.expiresAt), "MMM d")}</span>}
                                    </div>
                                </div>
                                {/* Allow delete if needed later */}
                            </div>
                            <p className="text-slate-600 text-sm leading-relaxed whitespace-pre-wrap">{item.content}</p>
                        </div>
                    ))}
                </div>
            )}

            {/* Create Dialog */}
            {isCreateOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                        <div className="p-4 border-b border-slate-100 flex justify-between items-center">
                            <h3 className="font-semibold text-lg">New Announcement</h3>
                            <button onClick={() => setIsCreateOpen(false)} className="text-slate-400 hover:text-slate-600">✕</button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Title</label>
                                <input
                                    required
                                    value={title}
                                    onChange={e => setTitle(e.target.value)}
                                    placeholder="e.g. Mid-Week Service Cancelled"
                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Audience Scope</label>
                                <select
                                    value={scope}
                                    onChange={e => setScope(e.target.value)}
                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 bg-white"
                                >
                                    <option value="GLOBAL">Global (Everyone)</option>
                                    <option value="LEADERS">Leaders Only</option>
                                    <option value="DEPARTMENT">Department Heads</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Message Content</label>
                                <textarea
                                    required
                                    value={content}
                                    onChange={e => setContent(e.target.value)}
                                    rows={5}
                                    placeholder="Type your announcement here..."
                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20"
                                />
                            </div>

                            <div className="flex justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setIsCreateOpen(false)}
                                    className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 rounded-lg"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isPending}
                                    className="px-4 py-2 text-sm font-medium text-white bg-primary hover:bg-primary/90 rounded-lg disabled:opacity-50 flex items-center gap-2"
                                >
                                    {isPending && <Loader2 className="w-4 h-4 animate-spin" />}
                                    Broadcast
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
