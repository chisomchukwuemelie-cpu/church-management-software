"use client";

import { useEffect, useState } from "react";
import {
    Calendar,
    CheckCircle2,
    XCircle,
    Clock,
    MapPin,
    ChevronLeft,
    Users,
    Zap,
    AlertCircle,
    Loader2
} from "lucide-react";
import { getMemberAssignments, updateAssignmentStatus } from "@/app/actions/rota";
import { format } from "date-fns";
import { toast } from "sonner";
import Link from "next/link";

export default function VolunteerPortal() {
    const [assignments, setAssignments] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const loadAssignments = async () => {
        const data = await getMemberAssignments();
        setAssignments(data);
        setLoading(false);
    };

    useEffect(() => {
        loadAssignments();
    }, []);

    const handleStatusUpdate = async (id: string, status: "CONFIRMED" | "DECLINED") => {
        const res = await updateAssignmentStatus(id, status);
        if (res.success) {
            toast.success(`Assignment ${status.toLowerCase()}ed`);
            setAssignments(prev => prev.map(a => a.id === id ? { ...a, status } : a));
        } else {
            toast.error("Failed to update status");
        }
    };

    return (
        <div className="flex flex-col h-screen max-h-screen bg-[#020617] text-white">
            <div className="p-6 border-b border-white/5 flex items-center justify-between sticky top-0 bg-[#020617] z-10">
                <div className="flex items-center gap-4">
                    <Link href="/app" className="p-2 hover:bg-white/5 rounded-xl transition-all">
                        <ChevronLeft className="w-6 h-6" />
                    </Link>
                    <h1 className="text-2xl font-black tracking-tight">VOLUNTEER HUB</h1>
                </div>
                <div className="bg-emerald-500/10 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border border-emerald-500/20 text-white">
                    Active Server
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 scrollbar-hide space-y-8 pb-24">
                {/* 1. Header Hero */}
                <div className="p-8 bg-gradient-to-br from-indigo-600 to-violet-700 rounded-[2.5rem] relative overflow-hidden group shadow-2xl shadow-indigo-500/20">
                    <div className="absolute top-0 right-0 p-8">
                        <Users className="w-20 h-20 text-white/10 group-hover:scale-110 transition-transform duration-500" />
                    </div>
                    <div className="relative z-10 space-y-2">
                        <h2 className="text-2xl font-black text-white italic">Your Service Rota</h2>
                        <p className="text-indigo-100/80 text-sm font-medium">Manage your upcoming assignments and serving commitments.</p>
                    </div>
                </div>

                {/* 2. Upcoming Assignments */}
                <div className="space-y-6">
                    <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] px-2 flex items-center gap-2">
                        <Clock className="w-3 h-3" />
                        Next Servings
                    </h3>

                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-20 gap-4">
                            <Loader2 className="w-8 h-8 animate-spin text-primary" />
                            <p className="text-slate-500 text-xs font-black uppercase tracking-widest">Optimizing Schedule</p>
                        </div>
                    ) : assignments.length > 0 ? (
                        <div className="space-y-4">
                            {assignments.map((assignment) => (
                                <div key={assignment.id} className="bg-slate-900/40 border border-white/5 rounded-[2rem] p-6 hover:border-white/10 transition-all space-y-6">
                                    <div className="flex justify-between items-start">
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-2">
                                                <span className={`px-2 py-0.5 rounded-md text-[8px] font-black uppercase tracking-widest border ${assignment.status === 'CONFIRMED' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                                                        assignment.status === 'DECLINED' ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' :
                                                            'bg-amber-500/10 text-amber-400 border-amber-500/20'
                                                    }`}>
                                                    {assignment.status}
                                                </span>
                                            </div>
                                            <h4 className="text-lg font-black text-white">{assignment.event.name}</h4>
                                            <p className="text-primary text-xs font-bold uppercase tracking-wider">{assignment.role}</p>
                                        </div>
                                        <div className="p-3 bg-white/5 rounded-2xl">
                                            <Zap className="w-5 h-5 text-primary" />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4 py-4 border-y border-white/5">
                                        <div className="flex items-center gap-3">
                                            <Calendar className="w-4 h-4 text-slate-500" />
                                            <div>
                                                <p className="text-[10px] font-black text-slate-500 uppercase">Date</p>
                                                <p className="text-xs font-bold">{format(new Date(assignment.event.date), "MMM d, yyyy")}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <MapPin className="w-4 h-4 text-slate-500" />
                                            <div>
                                                <p className="text-[10px] font-black text-slate-500 uppercase">Location</p>
                                                <p className="text-xs font-bold truncate">{assignment.event.location || "Sanctuary"}</p>
                                            </div>
                                        </div>
                                    </div>

                                    {assignment.status === 'PENDING' && (
                                        <div className="flex gap-3">
                                            <button
                                                onClick={() => handleStatusUpdate(assignment.id, 'CONFIRMED')}
                                                className="flex-1 py-4 bg-emerald-600 text-white rounded-2xl font-black text-xs flex items-center justify-center gap-2 hover:bg-emerald-500 transition-all active:scale-95 shadow-lg shadow-emerald-600/20"
                                            >
                                                <CheckCircle2 className="w-4 h-4" />
                                                CONFIRM
                                            </button>
                                            <button
                                                onClick={() => handleStatusUpdate(assignment.id, 'DECLINED')}
                                                className="px-6 py-4 bg-white/5 rounded-2xl font-black text-xs flex items-center justify-center gap-2 hover:bg-rose-600/20 hover:text-rose-400 transition-all border border-white/5 text-white"
                                            >
                                                <XCircle className="w-4 h-4" />
                                                DECLINE
                                            </button>
                                        </div>
                                    )}

                                    {assignment.status === 'CONFIRMED' && (
                                        <div className="flex items-center justify-center py-2 bg-emerald-500/10 rounded-xl border border-emerald-500/20 text-white">
                                            <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest flex items-center gap-2">
                                                <CheckCircle2 className="w-3 h-3" />
                                                You're scheduled to serve!
                                            </p>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="p-12 bg-slate-900/40 rounded-[2.5rem] border border-dashed border-white/10 text-center space-y-4">
                            <AlertCircle className="w-12 h-12 text-foreground mx-auto" />
                            <div>
                                <h4 className="text-lg font-bold text-slate-300">No Assignments</h4>
                                <p className="text-slate-500 text-sm mt-2">You don't have any upcoming serving assignments yet.</p>
                            </div>
                            <button className="px-6 py-3 bg-white text-foreground rounded-full text-xs font-black uppercase tracking-wider">Browse Roles</button>
                        </div>
                    )}
                </div>

                {/* 3. Community Stats */}
                <div className="p-6 bg-slate-900/20 border border-white/5 rounded-[2rem] flex items-center justify-between">
                    <div className="space-y-1">
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Total Hours Served</p>
                        <p className="text-2xl font-black text-white">48.5h</p>
                    </div>
                    <div className="w-12 h-12 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary-foreground">
                        <Zap className="w-6 h-6 text-primary" />
                    </div>
                </div>
            </div>
        </div>
    );
}
