"use client";

import { useEffect, useState } from "react";
import {
    Bell,
    Check,
    ChevronLeft,
    Info,
    Calendar,
    Zap,
    Heart,
    Trash2,
    Clock
} from "lucide-react";
import { getNotifications, markNotificationAsRead } from "@/app/actions/notifications";
import { formatDistanceToNow } from "date-fns";
import Link from "next/link";

export default function NotificationsPage() {
    const [notifications, setNotifications] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const loadNotifications = async () => {
        const res = await getNotifications();
        if (res.success) {
            setNotifications(res.data || []);
        }
        setLoading(false);
    };

    useEffect(() => {
        loadNotifications();
    }, []);

    const handleMarkAsRead = async (id: string) => {
        const res = await markNotificationAsRead(id);
        if (res.success) {
            setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
        }
    };

    const getTypeStyles = (type: string) => {
        switch (type) {
            case "EVENT": return "bg-amber-500/10 text-amber-500 border-amber-500/20";
            case "VOLUNTEER": return "bg-emerald-500/10 text-emerald-500 border-emerald-500/20";
            case "GIVING": return "bg-rose-500/10 text-rose-500 border-rose-500/20";
            case "INFO": return "bg-sky-500/10 text-sky-500 border-sky-500/20";
            default: return "bg-slate-500/10 text-slate-500 border-slate-500/20";
        }
    };

    const getTypeIcon = (type: string) => {
        switch (type) {
            case "EVENT": return <Calendar className="w-4 h-4" />;
            case "VOLUNTEER": return <Zap className="w-4 h-4" />;
            case "GIVING": return <Heart className="w-4 h-4" />;
            default: return <Info className="w-4 h-4" />;
        }
    };

    return (
        <div className="flex flex-col h-screen max-h-screen bg-[#020617] text-white">
            <div className="p-6 border-b border-white/5 flex items-center justify-between sticky top-0 bg-[#020617] z-10">
                <div className="flex items-center gap-4">
                    <Link href="/app" className="p-2 hover:bg-white/5 rounded-xl transition-all">
                        <ChevronLeft className="w-6 h-6" />
                    </Link>
                    <h1 className="text-2xl font-black tracking-tight">NOTIFICATIONS</h1>
                </div>
                {notifications.some(n => !n.read) && (
                    <div className="w-2 h-2 bg-primary rounded-full animate-ping text-primary-foreground" />
                )}
            </div>

            <div className="flex-1 overflow-y-auto p-6 scrollbar-hide space-y-4 pb-24">
                {loading ? (
                    <div className="space-y-4">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="h-24 bg-slate-900/40 rounded-3xl animate-pulse" />
                        ))}
                    </div>
                ) : notifications.length > 0 ? (
                    notifications.map((n) => (
                        <div
                            key={n.id}
                            className={`p-6 rounded-[2rem] border transition-all relative overflow-hidden group ${n.read
                                    ? "bg-slate-900/20 border-white/5 opacity-60"
                                    : "bg-slate-900/60 border-primary/30 shadow-lg shadow-indigo-500/5"
                                }`}
                        >
                            {!n.read && (
                                <div className="absolute top-0 right-0 p-4">
                                    <button
                                        onClick={() => handleMarkAsRead(n.id)}
                                        className="p-2 bg-primary/20 text-primary rounded-xl hover:bg-primary/90 hover:text-primary-foreground transition-all"
                                        title="Mark as read"
                                    >
                                        <Check className="w-4 h-4" />
                                    </button>
                                </div>
                            )}

                            <div className="flex gap-4 items-start">
                                <div className={`p-3 rounded-2xl border ${getTypeStyles(n.type)}`}>
                                    {getTypeIcon(n.type)}
                                </div>
                                <div className="space-y-1 pr-8">
                                    <h3 className={`font-black tracking-tight ${n.read ? "text-slate-300" : "text-white"}`}>
                                        {n.title}
                                    </h3>
                                    <p className="text-sm text-slate-400 font-medium leading-relaxed">
                                        {n.message}
                                    </p>
                                    <div className="flex items-center gap-2 mt-3 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                                        <Clock className="w-3 h-3" />
                                        {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
                                    </div>
                                </div>
                            </div>

                            {n.link && (
                                <Link
                                    href={n.link}
                                    className="mt-6 w-full py-4 bg-white/5 border border-white/5 rounded-2xl flex items-center justify-center gap-2 text-xs font-black uppercase tracking-wider hover:bg-white/10 transition-all"
                                >
                                    Take Action
                                    <ChevronLeft className="w-4 h-4 rotate-180" />
                                </Link>
                            )}
                        </div>
                    ))
                ) : (
                    <div className="flex flex-col items-center justify-center py-32 text-center space-y-6">
                        <div className="w-20 h-20 bg-slate-900/60 rounded-[2.5rem] flex items-center justify-center border border-white/5">
                            <Bell className="w-8 h-8 text-slate-700" />
                        </div>
                        <div>
                            <h3 className="text-xl font-black text-white">All Caught Up</h3>
                            <p className="text-slate-400 text-sm mt-2 max-w-[200px] mx-auto">No new notifications at the moment.</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
