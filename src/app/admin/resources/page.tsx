"use client";

import { useState, useEffect } from "react";
import { getResources, createResource, deleteResource } from "@/app/actions/resources";
import { BookOpen, Plus, Trash2, Link as LinkIcon, ShoppingBag, Loader2, FileText, Headphones, ExternalLink } from "lucide-react";
import { format } from "date-fns";

export default function ResourcesPage() {
    const [resources, setResources] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isCreating, setIsCreating] = useState(false);
    const [formData, setFormData] = useState({
        title: "",
        author: "",
        type: "BOOK",
        description: "",
        purchaseUrl: "",
        isFree: false
    });

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setLoading(true);
        const data = await getResources();
        setResources(data);
        setLoading(false);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        const res = await createResource(formData);

        if (res.success) {
            setIsCreating(false);
            setFormData({ title: "", author: "", type: "BOOK", description: "", purchaseUrl: "", isFree: false });
            loadData();
        } else {
            alert("Failed to add resource.");
            setLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Remove this resource?")) return;
        await deleteResource(id);
        loadData();
    };

    const getTypeIcon = (type: string) => {
        switch (type) {
            case "AUDIOBOOK": return <Headphones className="w-5 h-5 text-purple-500" />;
            case "PDF": return <FileText className="w-5 h-5 text-rose-500" />;
            default: return <BookOpen className="w-5 h-5 text-indigo-500" />;
        }
    };

    return (
        <div className="p-6 max-w-[1600px] mx-auto animate-in fade-in duration-500">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900">Bookstore & Resources</h1>
                    <p className="text-slate-500">Manage digital and physical materials available to members.</p>
                </div>
                <button
                    onClick={() => setIsCreating(true)}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium flex items-center gap-2 transition-all shadow-sm"
                >
                    <Plus className="w-4 h-4" /> Add Resource
                </button>
            </div>

            {/* Create Modal */}
            {isCreating && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6 animate-in zoom-in-95 duration-200">
                        <h2 className="text-xl font-bold text-slate-900 mb-4">Add New Resource</h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Title</label>
                                <input required type="text" value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="e.g. Kingdom Principles" />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Author</label>
                                    <input required type="text" value={formData.author} onChange={e => setFormData({ ...formData, author: e.target.value })} className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="Author Name" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Type</label>
                                    <select value={formData.type} onChange={e => setFormData({ ...formData, type: e.target.value })} className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none">
                                        <option value="BOOK">Hardcover/Paperback</option>
                                        <option value="EBOOK">E-Book</option>
                                        <option value="AUDIOBOOK">Audiobook</option>
                                        <option value="PDF">PDF Guide</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                                <textarea rows={2} value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="Brief summary..." />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Purchase / Download Link</label>
                                <input type="url" value={formData.purchaseUrl} onChange={e => setFormData({ ...formData, purchaseUrl: e.target.value })} className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="https://..." />
                            </div>

                            <div className="flex items-center gap-2">
                                <input type="checkbox" id="isFree" checked={formData.isFree} onChange={e => setFormData({ ...formData, isFree: e.target.checked })} className="w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500" />
                                <label htmlFor="isFree" className="text-sm text-slate-700 font-medium">This item is free</label>
                            </div>

                            <div className="flex gap-3 mt-6 pt-2">
                                <button type="button" onClick={() => setIsCreating(false)} className="flex-1 py-2 text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg font-medium">Cancel</button>
                                <button type="submit" disabled={loading} className="flex-1 py-2 text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg font-medium flex justify-center items-center gap-2">
                                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save Resource"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* List */}
            {loading && !isCreating ? (
                <div className="py-20 flex justify-center text-slate-400 font-medium animate-pulse">Loading resources...</div>
            ) : resources.length === 0 ? (
                <div className="py-20 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                    <BookOpen className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                    <h3 className="text-lg font-bold text-slate-700">No Resources Yet</h3>
                    <p className="text-slate-500">Add books, study guides, or audio materials.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {resources.map((item) => (
                        <div key={item.id} className="bg-white border border-slate-200 rounded-xl p-5 hover:shadow-lg transition-all flex flex-col items-start gap-4 group">
                            <div className="w-full flex justify-between items-start">
                                <div className="p-3 bg-slate-50 rounded-xl group-hover:bg-indigo-50 transition-colors">
                                    {getTypeIcon(item.type)}
                                </div>
                                <button onClick={() => handleDelete(item.id)} className="text-slate-300 hover:text-rose-500 transition-colors">
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>

                            <div>
                                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider bg-slate-100 px-2 py-1 rounded-md">{item.type}</span>
                                <h3 className="font-bold text-slate-800 text-lg mt-2 line-clamp-1">{item.title}</h3>
                                <p className="text-sm text-slate-500 font-medium">{item.author}</p>
                            </div>

                            {item.description && (
                                <p className="text-xs text-slate-400 line-clamp-2">{item.description}</p>
                            )}

                            <div className="w-full pt-4 mt-auto border-t border-slate-100 flex items-center justify-between">
                                <span className={`text-xs font-bold ${item.isFree ? 'text-emerald-600' : 'text-slate-600'}`}>
                                    {item.isFree ? "FREE DOWNLOAD" : "PURCHASE"}
                                </span>
                                {item.purchaseUrl && (
                                    <a href={item.purchaseUrl} target="_blank" className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors">
                                        <ExternalLink className="w-4 h-4" />
                                    </a>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
