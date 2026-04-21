"use client";

import { useState, useEffect } from "react";
import { getMedia, createMedia, deleteMedia } from "@/app/actions/media";
import { PlayCircle, Plus, Trash2, Youtube, ExternalLink, Loader2, Video } from "lucide-react";
import { format } from "date-fns";
import { useRouter } from "next/navigation";

export default function AdminMediaPage() {
    const [mediaList, setMediaList] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isCreating, setIsCreating] = useState(false);
    const [formData, setFormData] = useState({
        title: "",
        preacher: "",
        url: "",
        type: "SERMON",
        date: new Date().toISOString().split('T')[0]
    });

    // Load Media
    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setLoading(true);
        const data = await getMedia();
        setMediaList(data);
        setLoading(false);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true); // Optimistic loading
        const res = await createMedia({
            ...formData,
            date: new Date(formData.date)
        });

        if (res.success) {
            setIsCreating(false);
            setFormData({ title: "", preacher: "", url: "", type: "SERMON", date: new Date().toISOString().split('T')[0] });
            loadData(); // Refresh
        } else {
            alert("Failed to add media.");
            setLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure you want to remove this item?")) return;
        await deleteMedia(id);
        loadData();
    };

    const getThumbnail = (url: string) => {
        if (url.includes("youtube.com") || url.includes("youtu.be")) {
            const videoId = url.split("v=")[1]?.split("&")[0] || url.split("/").pop();
            return `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`;
        }
        return null;
    };

    return (
        <div className="p-6 max-w-[1600px] mx-auto animate-in fade-in duration-500">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-foreground">Media Library</h1>
                    <p className="text-slate-500">Manage sermons, live streams, and external video links.</p>
                </div>
                <button
                    onClick={() => setIsCreating(true)}
                    className="px-4 py-2 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg font-medium flex items-center gap-2 transition-all shadow-sm"
                >
                    <Plus className="w-4 h-4" /> Add Media
                </button>
            </div>

            {/* Create Modal (Simple Inline Overlay) */}
            {isCreating && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6 animate-in zoom-in-95 duration-200">
                        <h2 className="text-xl font-bold text-foreground mb-4">Add New Media</h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Title</label>
                                <input required type="text" value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary outline-none" placeholder="e.g. Sunday Service: Power of Faith" />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Preacher / Author</label>
                                    <input type="text" value={formData.preacher} onChange={e => setFormData({ ...formData, preacher: e.target.value })} className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary outline-none" placeholder="e.g. Pst. John" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Date</label>
                                    <input required type="date" value={formData.date} onChange={e => setFormData({ ...formData, date: e.target.value })} className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Video URL (YouTube/Vimeo)</label>
                                <input required type="url" value={formData.url} onChange={e => setFormData({ ...formData, url: e.target.value })} className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary outline-none" placeholder="https://youtube.com/watch?v=..." />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Type</label>
                                <select value={formData.type} onChange={e => setFormData({ ...formData, type: e.target.value })} className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary outline-none">
                                    <option value="SERMON">Sermon</option>
                                    <option value="LIVE">Live Stream</option>
                                    <option value="WORSHIP">Worship</option>
                                    <option value="OTHER">Other</option>
                                </select>
                            </div>

                            <div className="flex gap-3 mt-6 pt-2">
                                <button type="button" onClick={() => setIsCreating(false)} className="flex-1 py-2 text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg font-medium">Cancel</button>
                                <button type="submit" disabled={loading} className="flex-1 py-2 text-primary-foreground bg-primary hover:bg-primary/90 rounded-lg font-medium flex justify-center items-center gap-2">
                                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save Media"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* List */}
            {loading && !isCreating ? (
                <div className="py-20 flex justify-center text-slate-400 font-medium animate-pulse">Loading library...</div>
            ) : mediaList.length === 0 ? (
                <div className="py-20 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                    <Video className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                    <h3 className="text-lg font-bold text-slate-700">No Media Found</h3>
                    <p className="text-slate-500">Add your first sermon, live stream, or video.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {mediaList.map((item) => (
                        <div key={item.id} className="bg-white border border-slate-200 rounded-xl overflow-hidden hover:shadow-lg transition-all group">
                            {/* Thumbnail */}
                            <div className="aspect-video bg-slate-100 relative group-hover:bg-slate-900 transition-colors">
                                {getThumbnail(item.url) ? (
                                    <img src={getThumbnail(item.url)!} alt={item.title} className="w-full h-full object-cover opacity-90 group-hover:opacity-60 transition-opacity" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-slate-400">
                                        <Youtube className="w-12 h-12" />
                                    </div>
                                )}
                                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity gap-2">
                                    <a href={item.url} target="_blank" className="p-2 bg-white/20 backdrop-blur-sm rounded-full text-primary-foreground hover:bg-primary/90 transition-colors">
                                        <ExternalLink className="w-5 h-5" />
                                    </a>
                                    <button onClick={() => handleDelete(item.id)} className="p-2 bg-white/20 backdrop-blur-sm rounded-full text-white hover:bg-rose-600 transition-colors">
                                        <Trash2 className="w-5 h-5" />
                                    </button>
                                </div>
                                <span className="absolute top-2 right-2 px-2 py-0.5 bg-black/60 text-white text-[10px] font-bold uppercase rounded backdrop-blur-md">
                                    {item.type}
                                </span>
                            </div>

                            {/* Info */}
                            <div className="p-4">
                                <h3 className="font-bold text-foreground line-clamp-1 mb-1">{item.title}</h3>
                                <div className="flex justify-between items-center text-xs text-slate-500">
                                    <span className="font-medium text-slate-600">{item.preacher || "Various"}</span>
                                    <span>{format(new Date(item.date), "MMM d, yyyy")}</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
