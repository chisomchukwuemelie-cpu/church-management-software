"use client";

import { BookOpen, ArrowLeft, Loader2, Calendar, User } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getAnnouncements } from "@/app/actions/member-hub";
import { format } from "date-fns";

export default function BulletinPage() {
    const [announcements, setAnnouncements] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadBulletins();
    }, []);

    const loadBulletins = async () => {
        const res = await getAnnouncements();
        if (res.success && res.data) {
            setAnnouncements(res.data);
        }
        setLoading(false);
    };

    return (
        <div className="max-w-md mx-auto min-h-screen bg-[#020617] text-slate-200 p-6">
            <Link href="/app" className="flex items-center gap-2 text-indigo-400 mb-8">
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Today</span>
            </Link>
            <div className="space-y-6 text-center">
                <div className="p-4 bg-sky-500/10 text-sky-400 rounded-full w-fit mx-auto">
                    <BookOpen className="h-12 w-12" />
                </div>
                <h1 className="text-3xl font-bold text-white">Digital Bulletin</h1>
                <p className="text-slate-400">Stay updated with this week&apos;s announcements and service notes.</p>

                <div className="pt-4 space-y-4 text-left">
                    {loading ? (
                        <div className="text-center py-12">
                            <Loader2 className="w-6 h-6 animate-spin mx-auto text-indigo-500" />
                        </div>
                    ) : announcements.length === 0 ? (
                        <div className="text-center py-12 opacity-50">
                            <BookOpen className="h-12 w-12 mx-auto mb-4 text-slate-600" />
                            <p className="text-slate-400">No announcements yet</p>
                        </div>
                    ) : (
                        announcements.map((ann) => (
                            <div key={ann.id} className="p-6 bg-slate-900 border border-slate-800 rounded-3xl space-y-3">
                                <div className="flex items-start justify-between">
                                    <h2 className="text-lg font-bold text-white">{ann.title}</h2>
                                    {ann.scope !== "GLOBAL" && (
                                        <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-indigo-500/20 text-indigo-400 rounded-md">
                                            {ann.scope}
                                        </span>
                                    )}
                                </div>
                                <p className="text-sm text-slate-300 leading-relaxed">
                                    {ann.content}
                                </p>
                                <div className="flex items-center gap-3 text-[10px] text-slate-500 pt-1">
                                    <span className="flex items-center gap-1">
                                        <Calendar className="h-3 w-3" />
                                        {format(new Date(ann.createdAt), "MMM d, yyyy")}
                                    </span>
                                    {ann.expiresAt && (
                                        <span className="text-amber-500/60">
                                            Expires {format(new Date(ann.expiresAt), "MMM d")}
                                        </span>
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}
