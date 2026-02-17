
"use client";

import { useState, useTransition, useEffect } from "react";
import { format } from "date-fns";
import { Megaphone, Plus, Trash2, Calendar, LayoutTemplate, Loader2 } from "lucide-react";
import { createAnnouncement, getAnnouncements, deleteAnnouncement } from "@/app/actions/communications";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";

export default function AnnouncementsTab() {
    const [isCreating, setIsCreating] = useState(false);
    const [isPending, startTransition] = useTransition();
    const router = useRouter();
    const [announcements, setAnnouncements] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const loadAnnouncements = async () => {
        setLoading(true);
        const data = await getAnnouncements();
        setAnnouncements(data);
        setLoading(false);
    };

    useEffect(() => {
        loadAnnouncements();
    }, []);

    const [formData, setFormData] = useState({
        title: "",
        content: "",
        scope: "GLOBAL",
        expiresAt: ""
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        startTransition(async () => {
            const res = await createAnnouncement({
                title: formData.title,
                content: formData.content,
                type: formData.scope,
                date: new Date(),
                expiresAt: formData.expiresAt ? new Date(formData.expiresAt) : undefined
            });

            if (res.success) {
                toast.success("Announcement published!");
                setIsCreating(false);
                setFormData({ title: "", content: "", scope: "GLOBAL", expiresAt: "" });
                loadAnnouncements();
            } else {
                toast.error("Failed to publish announcement.");
            }
        });
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure you want to delete this announcement?")) return;

        const res = await deleteAnnouncement(id);
        if (res.success) {
            toast.success("Announcement deleted");
            loadAnnouncements();
        } else {
            toast.error("Failed to delete");
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <div>
                    <h2 className="text-xl font-bold text-slate-900">Announcements & Banners</h2>
                    <p className="text-slate-500 text-sm">Manage news feeds and dashboard banners.</p>
                </div>
                <button
                    onClick={() => setIsCreating(true)}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-bold flex items-center gap-2 hover:bg-indigo-700 transition-colors"
                >
                    <Plus className="w-4 h-4" /> New Announcement
                </button>
            </div>

            {isCreating && (
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 animate-in fade-in slide-in-from-top-4">
                    <form onSubmit={handleSubmit} className="space-y-4 max-w-2xl">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-1">Title</label>
                                <input
                                    required
                                    value={formData.title}
                                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                                    className="w-full p-2 border border-slate-300 rounded-lg"
                                    placeholder="e.g. Youth Camp 2024"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-1">Scope</label>
                                <select
                                    value={formData.scope}
                                    onChange={e => setFormData({ ...formData, scope: e.target.value })}
                                    className="w-full p-2 border border-slate-300 rounded-lg"
                                >
                                    <option value="GLOBAL">Global Feed</option>
                                    <option value="BANNER">Dashboard Banner (Featured)</option>
                                    <option value="DEPARTMENT">Department Only</option>
                                    <option value="LEADERS">Leaders Only</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-1">Content</label>
                            <textarea
                                required
                                value={formData.content}
                                onChange={e => setFormData({ ...formData, content: e.target.value })}
                                className="w-full p-2 border border-slate-300 rounded-lg h-24 resize-none"
                                placeholder="Details about the announcement..."
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-1">Expiration Date (Optional)</label>
                            <input
                                type="date"
                                value={formData.expiresAt}
                                onChange={e => setFormData({ ...formData, expiresAt: e.target.value })}
                                className="w-full p-2 border border-slate-300 rounded-lg"
                            />
                        </div>

                        <div className="flex gap-3 pt-2">
                            <button
                                type="button"
                                onClick={() => setIsCreating(false)}
                                className="px-4 py-2 text-slate-600 font-bold hover:bg-slate-200 rounded-lg transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={isPending}
                                className="px-6 py-2 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50"
                            >
                                {isPending ? "Publishing..." : "Publish Now"}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* List */}
            {loading ? (
                <div className="space-y-4">
                    {[1, 2, 3].map(i => <Skeleton key={i} className="h-24 w-full rounded-xl" />)}
                </div>
            ) : announcements.length === 0 ? (
                <div className="p-12 text-center text-slate-400 border border-dashed border-slate-200 rounded-2xl">
                    <LayoutTemplate className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>No announcements found.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-4">
                    {announcements.map((item) => (
                        <div key={item.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex justify-between items-start group hover:border-indigo-200 transition-all">
                            <div className="flex gap-4">
                                <div className={`w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0 ${item.scope === 'BANNER' ? 'bg-amber-50 text-amber-600' : 'bg-indigo-50 text-indigo-600'}`}>
                                    <Megaphone className="w-6 h-6" />
                                </div>
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        <h3 className="font-bold text-slate-900">{item.title}</h3>
                                        {item.scope === 'BANNER' && <span className="text-[10px] px-2 py-0.5 bg-amber-100 text-amber-800 rounded-full font-bold">BANNER</span>}
                                        <span className="text-[10px] px-2 py-0.5 bg-slate-100 text-slate-500 rounded-full font-bold uppercase">{item.scope}</span>
                                    </div>
                                    <p className="text-sm text-slate-600 mb-2 line-clamp-2">{item.content}</p>
                                    <div className="flex items-center gap-4 text-xs text-slate-400">
                                        <span>Posted {format(new Date(item.createdAt), "MMM d, yyyy")}</span>
                                        {item.expiresAt && (
                                            <span className="flex items-center gap-1 text-amber-600">
                                                <Calendar className="w-3 h-3" />
                                                Expires {format(new Date(item.expiresAt), "MMM d")}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                            <button
                                onClick={() => handleDelete(item.id)}
                                className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                            >
                                <Trash2 className="w-4 h-4" />
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

