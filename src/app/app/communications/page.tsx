"use client";

import { useState } from "react";
import AnnouncementsTab from "@/components/admin/communications/AnnouncementsTab";
import FeedbackTab from "@/components/admin/communications/FeedbackTab";
import { Megaphone, MessageSquare } from "lucide-react";

export default function CommunicationsPage() {
    const [activeTab, setActiveTab] = useState<"ANNOUNCEMENTS" | "FEEDBACK">("ANNOUNCEMENTS");

    return (
        <div className="p-4 space-y-6 pb-24">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-white">Communications</h1>
                <p className="text-slate-400 mt-1 text-sm">Broadcasts & Feedback</p>
            </div>

            {/* Tabs */}
            <div className="flex items-center gap-4 border-b border-slate-800">
                <button
                    onClick={() => setActiveTab("ANNOUNCEMENTS")}
                    className={`pb-3 px-1 text-sm font-medium transition-all border-b-2 flex items-center gap-2 ${activeTab === "ANNOUNCEMENTS"
                        ? "border-indigo-500 text-indigo-400"
                        : "border-transparent text-slate-500 hover:text-slate-300"
                        }`}
                >
                    <Megaphone className="w-4 h-4" />
                    Announcements
                </button>
                <button
                    onClick={() => setActiveTab("FEEDBACK")}
                    className={`pb-3 px-1 text-sm font-medium transition-all border-b-2 flex items-center gap-2 ${activeTab === "FEEDBACK"
                        ? "border-indigo-500 text-indigo-400"
                        : "border-transparent text-slate-500 hover:text-slate-300"
                        }`}
                >
                    <MessageSquare className="w-4 h-4" />
                    Feedback
                </button>
            </div>

            {/* Content */}
            <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                {activeTab === "ANNOUNCEMENTS" && <AnnouncementsTab />}
                {activeTab === "FEEDBACK" && <FeedbackTab />}
            </div>
        </div>
    );
}
