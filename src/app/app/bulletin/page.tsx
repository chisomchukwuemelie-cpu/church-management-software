"use client";

import { BookOpen, ArrowLeft, Download, Check } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";

export default function BulletinPage() {
    const [downloading, setDownloading] = useState(false);
    const [downloaded, setDownloaded] = useState(false);

    const handleDownload = () => {
        setDownloading(true);
        setTimeout(() => {
            setDownloading(false);
            setDownloaded(true);
            toast.success("Download Complete", {
                description: "Bulletin saved to your device."
            });
        }, 1200);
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

                <div className="pt-6 space-y-4">
                    <div className="p-6 bg-slate-900 border border-slate-800 rounded-3xl text-left space-y-4">
                        <h2 className="text-xl font-bold text-white">Today&apos;s Service Notes</h2>
                        <div className="space-y-2">
                            <p className="text-sm font-bold text-indigo-400 uppercase tracking-widest">Scriptures:</p>
                            <p className="text-sm text-slate-300">Matthew 5:13-16, Ephesians 2:8-10</p>
                        </div>
                        <div className="space-y-2">
                            <p className="text-sm font-bold text-indigo-400 uppercase tracking-widest">Announcements:</p>
                            <ul className="text-sm text-slate-300 list-disc list-inside space-y-1">
                                <li>Youth camp registration ends Friday.</li>
                                <li>Bible Study on Wednesday at 6 PM.</li>
                                <li>New Members class this Sunday!</li>
                            </ul>
                        </div>
                    </div>

                    <button
                        onClick={handleDownload}
                        disabled={downloading || downloaded}
                        className="w-full flex items-center justify-center gap-2 py-3 bg-slate-800 hover:bg-slate-700 text-white font-medium rounded-xl border border-slate-700 transition-all disabled:opacity-75 disabled:cursor-not-allowed"
                    >
                        {downloading ? (
                            <span>Downloading...</span>
                        ) : downloaded ? (
                            <>
                                <Check className="h-4 w-4 text-emerald-400" />
                                <span className="text-emerald-400">Saved to Device</span>
                            </>
                        ) : (
                            <>
                                <Download className="h-4 w-4" />
                                <span>Download PDF Version</span>
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}
