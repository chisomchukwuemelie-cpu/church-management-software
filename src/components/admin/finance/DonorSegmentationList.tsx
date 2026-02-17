"use client";

import { Crown, Zap, AlertTriangle, ChevronRight, User } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface DonorSegmentationProps {
    segments: {
        pillars: any[];
        consistent: any[];
        atRisk: any[];
        new: any[];
    };
}

export function DonorSegmentationList({ segments }: DonorSegmentationProps) {
    const [activeTab, setActiveTab] = useState<keyof typeof segments>("pillars");

    const tabs = [
        { id: "pillars", label: "Core Pillars", icon: Crown, color: "text-amber-500", bg: "bg-amber-500/10" },
        { id: "new", label: "New Believers", icon: Zap, color: "text-indigo-500", bg: "bg-indigo-500/10" },
        { id: "atRisk", label: "Needs Retention", icon: AlertTriangle, color: "text-rose-500", bg: "bg-rose-500/10" },
    ];

    const currentList = segments[activeTab] || [];

    return (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden min-h-[500px] flex flex-col">
            <div className="p-8 border-b border-slate-100 bg-slate-50/50">
                <h3 className="text-xl font-bold text-slate-900">Donor Intelligence</h3>
                <p className="text-sm text-slate-500 mt-1">AI-segmented donor base for targeted engagement.</p>

                <div className="flex bg-white p-1 rounded-2xl border border-slate-200 mt-6 shadow-inner">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id as any)}
                            className={cn(
                                "flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs font-black uppercase tracking-widest transition-all",
                                activeTab === tab.id
                                    ? "bg-slate-900 text-white shadow-lg shadow-black/20 scale-[1.02]"
                                    : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                            )}
                        >
                            <tab.icon className={cn("w-4 h-4", activeTab === tab.id ? "text-white" : tab.color)} />
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            <div className="flex-1 overflow-y-auto">
                <div className="divide-y divide-slate-100">
                    {currentList.length > 0 ? (
                        currentList.map((member: any) => (
                            <div key={member.id} className="p-6 flex items-center justify-between hover:bg-slate-50 transition-colors group cursor-pointer">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-2xl bg-slate-900 flex items-center justify-center text-white font-black shadow-lg overflow-hidden relative">
                                        {member.avatar ? (
                                            <img src={member.avatar} alt={member.name} className="w-full h-full object-cover" />
                                        ) : (
                                            <span className="relative z-10">{member.name.split(' ').map((n: any) => n[0]).join('')}</span>
                                        )}
                                        <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/20 to-purple-600/20" />
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">{member.name}</h4>
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-0.5">Total Contributed: <span className="text-slate-900">${member.total.toLocaleString()}</span></p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="px-3 py-1 bg-slate-100 rounded-lg text-[10px] font-black text-slate-500 uppercase tracking-wider group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                                        Profile
                                    </div>
                                    <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-400 transition-all group-hover:translate-x-1" />
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="flex flex-col items-center justify-center p-20 text-center space-y-4">
                            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center border border-slate-100">
                                <User className="w-8 h-8 text-slate-300" />
                            </div>
                            <p className="text-slate-400 text-sm italic font-medium">No donors found in this segment for the current period.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
