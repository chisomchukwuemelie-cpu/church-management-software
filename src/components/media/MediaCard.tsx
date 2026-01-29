"use client";

import { Play, Calendar, User, Trash2, Video } from "lucide-react";
import { format } from "date-fns";
import { useTransition } from "react";
import { deleteMedia } from "@/app/actions/media";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface MediaCardProps {
    item: any;
}

export default function MediaCard({ item }: MediaCardProps) {
    const [isPending, startTransition] = useTransition();

    function handleDelete() {
        if (!confirm("Delete this media item?")) return;
        startTransition(async () => {
            const res = await deleteMedia(item.id);
            if (res.success) toast.success("Media deleted");
            else toast.error("Failed to delete");
        });
    }

    // Helper to get YouTube thumbnail if missing
    const getThumbnail = () => {
        if (item.thumbnail) return item.thumbnail;
        if (item.url.includes("youtube.com") || item.url.includes("youtu.be")) {
            const videoId = item.url.split("v=")[1]?.split("&")[0] || item.url.split("/").pop();
            return `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`;
        }
        return null;
    };

    const thumbnailUrl = getThumbnail();

    return (
        <div className="group bg-white rounded-xl border border-slate-200 overflow-hidden hover:shadow-lg transition-all duration-300">
            {/* Thumbnail Area */}
            <div className="aspect-video bg-slate-900 relative overflow-hidden">
                {thumbnailUrl ? (
                    <img
                        src={thumbnailUrl}
                        alt={item.title}
                        className="w-full h-full object-cover opacity-90 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center bg-slate-100">
                        <Video className="w-12 h-12 text-slate-300" />
                    </div>
                )}

                {/* Overlay Play Button */}
                <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/20"
                >
                    <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white/40 transition-colors">
                        <Play className="w-5 h-5 text-white fill-current ml-1" />
                    </div>
                </a>

                {/* Type Badge */}
                <div className="absolute top-2 right-2">
                    <span className="bg-black/60 backdrop-blur-md text-white text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wider">
                        {item.type}
                    </span>
                </div>
            </div>

            {/* Content Area */}
            <div className="p-4">
                <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold text-slate-900 line-clamp-1 group-hover:text-indigo-600 transition-colors">{item.title}</h3>
                    <button
                        onClick={handleDelete}
                        disabled={isPending}
                        className="text-slate-300 hover:text-rose-500 transition-colors"
                    >
                        <Trash2 className="w-4 h-4" />
                    </button>
                </div>

                {item.series && (
                    <p className="text-xs font-semibold text-indigo-500 uppercase tracking-wide mb-2">{item.series}</p>
                )}

                <div className="space-y-1 text-xs text-slate-500">
                    <div className="flex items-center gap-2">
                        <User className="w-3 h-3" />
                        <span>{item.preacher || "Unknown Speaker"}</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <Calendar className="w-3 h-3" />
                        <span>{format(new Date(item.date), "MMMM d, yyyy")}</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
