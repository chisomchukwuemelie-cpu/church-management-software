"use client";

import { useState, useEffect } from "react";
import { getMedia } from "@/app/actions/media";
import MediaCard from "./MediaCard";
import AddMediaDialog from "./AddMediaDialog";
import { Plus, Search, Filter, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function MediaGrid() {
    const [mediaItems, setMediaItems] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isAddOpen, setIsAddOpen] = useState(false);

    // Filters
    const [search, setSearch] = useState("");
    const [filterType, setFilterType] = useState<"ALL" | "SERMON" | "VIDEO">("ALL");

    useEffect(() => {
        loadMedia();
    }, []);

    async function loadMedia() {
        setLoading(true);
        try {
            const data = await getMedia();
            setMediaItems(data);
        } catch (error) {
            toast.error("Failed to load media");
        } finally {
            setLoading(false);
        }
    }

    const filteredItems = mediaItems.filter(item => {
        const matchesSearch = item.title.toLowerCase().includes(search.toLowerCase()) ||
            item.preacher?.toLowerCase().includes(search.toLowerCase()) ||
            item.series?.toLowerCase().includes(search.toLowerCase());
        const matchesType = filterType === "ALL" || item.type === filterType;
        return matchesSearch && matchesType;
    });

    return (
        <div className="space-y-6">
            {/* Toolbar */}
            <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                <div className="flex w-full md:w-auto gap-4">
                    <div className="relative flex-1 md:w-80">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                            placeholder="Search sermons, speakers..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
                        />
                    </div>

                    <select
                        value={filterType}
                        onChange={e => setFilterType(e.target.value as any)}
                        className="px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm bg-white"
                    >
                        <option value="ALL">All Media</option>
                        <option value="SERMON">Sermons</option>
                        <option value="VIDEO">Videos</option>
                    </select>
                </div>

                <button
                    onClick={() => setIsAddOpen(true)}
                    className="w-full md:w-auto flex items-center justify-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors shadow-lg shadow-indigo-500/20"
                >
                    <Plus className="w-4 h-4" />
                    Add Media
                </button>
            </div>

            {/* Content */}
            {loading ? (
                <div className="flex justify-center p-20"><Loader2 className="w-8 h-8 animate-spin text-slate-300" /></div>
            ) : filteredItems.length === 0 ? (
                <div className="text-center py-20 bg-slate-50 rounded-xl border-2 border-dashed border-slate-200">
                    <div className="inline-flex items-center justify-center w-12 h-12 bg-white rounded-full mb-4 shadow-sm border border-slate-100">
                        <Filter className="w-5 h-5 text-slate-400" />
                    </div>
                    <h3 className="text-foreground font-medium mb-1">No media found</h3>
                    <p className="text-slate-500 text-sm">Try adjusting your search or filters.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {filteredItems.map(item => (
                        <MediaCard key={item.id} item={item} />
                    ))}
                </div>
            )}

            <AddMediaDialog isOpen={isAddOpen} onClose={() => { setIsAddOpen(false); loadMedia(); }} />
        </div>
    );
}
