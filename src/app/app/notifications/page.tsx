"use client";

import { Bell, ArrowLeft, Mail, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export default function NotificationsPage() {
    const [notifications, setNotifications] = useState([
        { id: 1, title: "Roster Reminder", msg: "You are scheduled for PA / Sound this Sunday.", time: "2h ago", type: "urgent" },
        { id: 2, title: "New Sermon Available", msg: "Listen to 'Walking in Victory' by Pastor John.", time: "1d ago", type: "info" },
        { id: 3, title: "Group Message", msg: "Worship Team: Rehearsal moved to 7 PM.", time: "2d ago", type: "group" },
    ]);

    const handleClear = () => {
        setNotifications([]);
        toast.success("All cleared!", { description: "You're all caught up." });
    };

    const deleteOne = (id: number) => {
        setNotifications(prev => prev.filter(n => n.id !== id));
    };

    return (
        <div className="max-w-md mx-auto min-h-screen bg-[#020617] text-slate-200 p-6">
            <Link href="/app" className="flex items-center gap-2 text-indigo-400 mb-8">
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Today</span>
            </Link>
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <h1 className="text-3xl font-bold text-white">Notifications</h1>
                    {notifications.length > 0 && (
                        <button
                            onClick={handleClear}
                            className="text-xs text-slate-500 font-bold uppercase tracking-widest hover:text-white transition-colors"
                        >
                            Clear All
                        </button>
                    )}
                </div>

                <div className="space-y-4">
                    {notifications.length === 0 ? (
                        <div className="text-center py-12 opacity-50">
                            <Bell className="h-12 w-12 mx-auto mb-4 text-slate-600" />
                            <p className="text-slate-400">No new notifications</p>
                        </div>
                    ) : (
                        notifications.map((n) => (
                            <div key={n.id} className={cn(
                                "p-5 border rounded-2xl space-y-2 relative group transition-all",
                                n.type === 'urgent' ? 'bg-rose-500/10 border-rose-500/20' : 'bg-slate-900/50 border-slate-800'
                            )}>
                                <button
                                    onClick={() => deleteOne(n.id)}
                                    className="absolute top-4 right-4 p-2 text-slate-600 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-all"
                                >
                                    <Trash2 className="h-4 w-4" />
                                </button>
                                <div className="flex items-center justify-between pr-8">
                                    <div className="flex items-center gap-2">
                                        <div className={`h-2 w-2 rounded-full ${n.type === 'urgent' ? 'bg-rose-500' : 'bg-indigo-500'}`} />
                                        <span className="text-sm font-bold text-white">{n.title}</span>
                                    </div>
                                    <span className="text-[10px] text-slate-500">{n.time}</span>
                                </div>
                                <p className="text-xs text-slate-400 leading-relaxed pl-4">{n.msg}</p>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}
