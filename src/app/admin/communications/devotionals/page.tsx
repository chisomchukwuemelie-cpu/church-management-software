
"use client";

import { useState, useTransition, useEffect } from "react";
import { format } from "date-fns";
import { Plus, Trash2, Calendar, BookOpen, Sun, Loader2 } from "lucide-react";
import { createDevotional, getDevotionals } from "@/app/actions/content";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";

export default function DevotionalsPage() {
    const [isCreating, setIsCreating] = useState(false);
    const [isPending, startTransition] = useTransition();
    const [devotionals, setDevotionals] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    // Initial Load
    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setLoading(true);
        const data = await getDevotionals();
        setDevotionals(data);
        setLoading(false);
    };

    const [formData, setFormData] = useState({
        title: "",
        scripture: "",
        content: ""
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        startTransition(async () => {
            const res = await createDevotional(
                formData.title,
                formData.scripture,
                formData.content
            );

            if (res.success) {
                toast.success("Devotional published!");
                setIsCreating(false);
                setFormData({ title: "", scripture: "", content: "" });
                loadData();
            } else {
                toast.error("Failed to publish.");
            }
        });
    };

    return (
        <div className="p-8 max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-foreground">Daily Devotionals</h1>
                    <p className="text-slate-500 mt-1">Inspire the congregation with a daily word.</p>
                </div>
                <button
                    onClick={() => setIsCreating(true)}
                    className="px-4 py-2 bg-primary text-primary-foreground rounded-lg font-bold flex items-center gap-2 hover:bg-primary/90 transition-colors shadow-lg shadow-indigo-200"
                >
                    <Plus className="w-4 h-4" /> New Devotional
                </button>
            </div>

            {isCreating && (
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 animate-in fade-in slide-in-from-top-4">
                    <h2 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
                        <Sun className="w-5 h-5 text-orange-500" />
                        Drafting for {format(new Date(), "MMMM do, yyyy")}
                    </h2>
                    <form onSubmit={handleSubmit} className="space-y-4 max-w-2xl">
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-1">Title / Topic</label>
                            <input
                                required
                                value={formData.title}
                                onChange={e => setFormData({ ...formData, title: e.target.value })}
                                className="w-full p-2 border border-slate-300 rounded-lg"
                                placeholder="e.g. Walking in Faith"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-1">Scripture Reference</label>
                            <input
                                required
                                value={formData.scripture}
                                onChange={e => setFormData({ ...formData, scripture: e.target.value })}
                                className="w-full p-2 border border-slate-300 rounded-lg font-mono text-sm text-primary"
                                placeholder="e.g. Hebrews 11:1"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-1">Message Content</label>
                            <textarea
                                required
                                value={formData.content}
                                onChange={e => setFormData({ ...formData, content: e.target.value })}
                                className="w-full p-4 border border-slate-300 rounded-lg h-40 resize-none leading-relaxed"
                                placeholder="Write the devotional message here..."
                            />
                            <p className="text-right text-xs text-slate-400 mt-1">{formData.content.length} characters</p>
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
                                className="px-6 py-2 bg-primary text-primary-foreground font-bold rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50"
                            >
                                {isPending ? "Publishing..." : "Publish Now"}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* List */}
            <div className="grid grid-cols-1 gap-4">
                {loading ? (
                    <Skeleton className="h-32 w-full rounded-2xl" />
                ) : devotionals.length === 0 ? (
                    <div className="p-12 text-center text-slate-400 border border-dashed border-slate-200 rounded-2xl">
                        <BookOpen className="w-12 h-12 mx-auto mb-2 opacity-50" />
                        <p>No devotionals found.</p>
                        <p className="text-xs mt-1">Click "New Devotional" to start.</p>
                    </div>
                ) : (
                    devotionals.map((item) => (
                        <div key={item.id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-6 items-start group hover:border-indigo-200 transition-all">
                            <div className="w-16 h-16 bg-orange-50 rounded-2xl flex flex-col items-center justify-center text-orange-600 flex-shrink-0 border border-orange-100">
                                <span className="text-xs font-bold uppercase">{format(new Date(item.date), "MMM")}</span>
                                <span className="text-2xl font-bold">{format(new Date(item.date), "d")}</span>
                            </div>
                            <div className="flex-1">
                                <div className="flex items-center gap-3 mb-2">
                                    <h3 className="text-xl font-bold text-foreground">{item.title}</h3>
                                    <span className="px-2 py-0.5 bg-indigo-50 text-primary text-[10px] font-bold uppercase rounded-full tracking-wider border border-indigo-100">
                                        {item.scripture}
                                    </span>
                                </div>
                                <p className="text-slate-600 leading-relaxed line-clamp-3 md:line-clamp-2">{item.content}</p>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
