"use client";

import { useState, useEffect } from "react";
import { Search, Filter, Users, MessageSquare, Heart, MapPin, SearchCheck, Loader2, ChevronRight, Plus, Check } from "lucide-react";
import { getMemberDirectory, getDirectoryDepartments } from "@/app/actions/directory";
import { getPrayerRequests, createPrayerRequest, prayForRequest } from "@/app/actions/prayer";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { HubErrorBoundary } from "@/components/hub/HubErrorBoundary";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";

export default function CommunityPage() {
    const [tab, setTab] = useState<"DIRECTORY" | "PRAYER">("DIRECTORY");
    const [members, setMembers] = useState<any[]>([]);
    const [prayerRequests, setPrayerRequests] = useState<any[]>([]);
    const [departments, setDepartments] = useState<any[]>([]);
    const [search, setSearch] = useState("");
    const [selectedDept, setSelectedDept] = useState("");
    const [loading, setLoading] = useState(true);

    const [newPrayer, setNewPrayer] = useState("");
    const [isAnonymous, setIsAnonymous] = useState(false);
    const [posting, setPosting] = useState(false);

    useEffect(() => {
        if (tab === "DIRECTORY") loadDirectory();
        else loadPrayers();
    }, [tab, search, selectedDept]);

    useEffect(() => {
        const fetchDepts = async () => {
            const data = await getDirectoryDepartments();
            setDepartments(data);
        };
        fetchDepts();
    }, []);

    const loadDirectory = async () => {
        setLoading(true);
        const data = await getMemberDirectory({ search, departmentId: selectedDept });
        setMembers(data);
        setLoading(false);
    };

    const loadPrayers = async () => {
        setLoading(true);
        const data = await getPrayerRequests();
        setPrayerRequests(data);
        setLoading(false);
    };

    const handlePostPrayer = async () => {
        if (!newPrayer.trim()) return;
        setPosting(true);
        const res = await createPrayerRequest(newPrayer, isAnonymous);
        if (res.success) {
            toast.success("Prayer request posted to the wall!");
            setNewPrayer("");
            loadPrayers();
        }
        setPosting(false);
    };

    const handlePray = async (id: string) => {
        toast.success("Praying with you! 🙏");
        const res = await prayForRequest(id);
        if (res.success) {
            loadPrayers();
        }
    };

    return (
        <HubErrorBoundary>
            <div className="pb-32 animate-in fade-in duration-700">
                {/* Header Section */}
                <div className="pt-12 px-6 pb-6 bg-gradient-to-b from-indigo-950/20 to-transparent flex justify-between items-end">
                    <div>
                        <h1 className="text-3xl font-black text-white tracking-tighter mb-2">Community</h1>
                        <p className="text-slate-500 text-sm font-medium">United in faith and fellowship.</p>
                    </div>
                </div>

                {/* Tab Switcher */}
                <div className="px-6 flex gap-1 bg-[#020617] py-2 sticky top-0 z-30 border-b border-white/5 backdrop-blur-md">
                    <button
                        onClick={() => setTab("DIRECTORY")}
                        className={`flex-1 py-3 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all duration-300 ${tab === "DIRECTORY" ? "bg-primary text-primary-foreground shadow-[0_10px_30px_rgba(79,70,229,0.3)] scale-[1.02]" : "bg-white/5 text-slate-500 hover:bg-white/10"}`}
                    >
                        Members
                    </button>
                    <button
                        onClick={() => setTab("PRAYER")}
                        className={`flex-1 py-3 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all duration-300 ${tab === "PRAYER" ? "bg-primary text-primary-foreground shadow-[0_10px_30px_rgba(79,70,229,0.3)] scale-[1.02]" : "bg-white/5 text-slate-500 hover:bg-white/10"}`}
                    >
                        Prayer Wall
                    </button>
                </div>

                {tab === "DIRECTORY" ? (
                    <>
                        {/* Search & Filter Bar */}
                        <div className="px-6 py-4 space-y-4">
                            <div className="relative group">
                                <Input
                                    placeholder="Find someone..."
                                    className="bg-slate-900/50 border-white/10 rounded-2xl h-14 pl-12 pr-4 text-white placeholder:text-slate-600 focus:ring-2 focus:ring-primary/50 transition-all shadow-2xl"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-600 group-focus-within:text-indigo-400 transition-colors" />
                            </div>

                            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                                <button
                                    onClick={() => setSelectedDept("")}
                                    className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all whitespace-nowrap ${!selectedDept ? "bg-primary border-primary text-primary-foreground shadow-lg shadow-indigo-600/20" : "bg-white/5 border-white/5 text-slate-500"}`}
                                >
                                    All Members
                                </button>
                                {departments.map(dept => (
                                    <button
                                        key={dept.id}
                                        onClick={() => setSelectedDept(dept.id)}
                                        className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all whitespace-nowrap ${selectedDept === dept.id ? "bg-primary border-primary text-primary-foreground shadow-lg shadow-indigo-600/20" : "bg-white/5 border-white/5 text-slate-500"}`}
                                    >
                                        {dept.name}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Directory List */}
                        <div className="px-6 space-y-3">
                            {loading ? (
                                [1, 2, 3, 4, 5].map(i => <div key={i} className="h-20 bg-slate-900/50 rounded-3xl animate-pulse" />)
                            ) : members.length === 0 ? (
                                <div className="py-20 text-center space-y-4">
                                    <SearchCheck className="w-12 h-12 text-foreground mx-auto" />
                                    <p className="text-slate-500 text-sm font-bold italic">No one found matching your search.</p>
                                </div>
                            ) : (
                                members.map((member) => (
                                    <div key={member.id} className="group bg-white/[0.03] backdrop-blur-md border border-white/5 rounded-[2.5rem] p-4 flex items-center gap-4 hover:bg-white/[0.08] transition-all duration-500 cursor-pointer shadow-lg">
                                        <Avatar className="w-14 h-14 border-2 border-white/10 shadow-xl group-hover:scale-110 transition-transform duration-500">
                                            <AvatarImage src={member.avatar || ""} />
                                            <AvatarFallback className="bg-gradient-to-br from-indigo-600 to-violet-700 text-white font-black text-lg">{member.firstName[0]}{member.lastName[0]}</AvatarFallback>
                                        </Avatar>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2">
                                                <h3 className="font-bold text-slate-100 truncate tracking-tight">{member.firstName} {member.lastName}</h3>
                                                {member.title && <Badge variant="outline" className="text-[8px] h-4 font-black bg-primary/10 text-primary border-primary/20 uppercase">{member.title}</Badge>}
                                            </div>
                                            <div className="flex flex-wrap gap-1 mt-1">
                                                {member.departmentMembers?.map((dm: any) => (
                                                    <span key={dm.department.name} className="text-[9px] font-bold text-slate-500 flex items-center gap-1"><Users className="w-2.5 h-2.5" />{dm.department.name}</span>
                                                ))}
                                                {(!member.departmentMembers || member.departmentMembers.length === 0) && <span className="text-[9px] font-bold text-slate-600 uppercase tracking-widest">Active Member</span>}
                                            </div>
                                        </div>
                                        <ChevronRight className="w-5 h-5 text-slate-700" />
                                    </div>
                                ))
                            )}
                        </div>
                    </>
                ) : (
                    <div className="px-6 space-y-8 py-6">
                        {/* Post Prayer */}
                        <div className="bg-gradient-to-br from-indigo-600/20 to-violet-800/10 p-6 rounded-[2.5rem] border border-white/10 shadow-2xl relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                                <Heart className="w-24 h-24 text-white" />
                            </div>
                            <h3 className="text-xl font-bold text-white mb-4 tracking-tight flex items-center gap-2">
                                <Plus className="w-5 h-5 text-primary" />
                                Request Prayer
                            </h3>
                            <textarea
                                value={newPrayer}
                                onChange={(e) => setNewPrayer(e.target.value)}
                                placeholder="I need prayer for..."
                                className="w-full bg-slate-900/50 border border-white/10 rounded-2xl p-4 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-primary/50 h-28 resize-none mb-4"
                            />
                            <div className="flex items-center justify-between">
                                <label className="flex items-center gap-2 cursor-pointer select-none">
                                    <input
                                        type="checkbox"
                                        checked={isAnonymous}
                                        onChange={(e) => setIsAnonymous(e.target.checked)}
                                        className="sr-only"
                                    />
                                    <div className={`w-10 h-6 rounded-full transition-colors flex items-center px-1 ${isAnonymous ? 'bg-primary' : 'bg-slate-800'}`}>
                                        <div className={`w-4 h-4 bg-white rounded-full transition-transform ${isAnonymous ? 'translate-x-4' : 'translate-x-0'}`} />
                                    </div>
                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Post Anonymously</span>
                                </label>
                                <button
                                    onClick={handlePostPrayer}
                                    disabled={posting || !newPrayer.trim()}
                                    className="px-6 py-3 bg-primary text-primary-foreground rounded-xl font-black text-[10px] uppercase tracking-widest shadow-lg shadow-indigo-600/30 hover:scale-105 active:scale-95 transition-all disabled:opacity-50"
                                >
                                    {posting ? "Posting..." : "Post to Wall"}
                                </button>
                            </div>
                        </div>

                        <div className="space-y-4">
                            {prayerRequests.map((prayer) => (
                                <div key={prayer.id} className="glass-panel rounded-[2.5rem] p-6 space-y-4 animate-in slide-in-from-bottom-4 duration-500 shadow-2xl transition-transform hover:scale-[1.01]">
                                    <div className="flex justify-between items-start">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary-foreground">
                                                <Heart className={`w-5 h-5 ${prayer.prayedCount > 0 ? 'text-rose-500 fill-rose-500' : 'text-slate-700'}`} />
                                            </div>
                                            <div>
                                                <p className="text-xs font-black text-white uppercase tracking-widest">{prayer.isAnonymous ? "Anonymous Saint" : "Church Family"}</p>
                                                <p className="text-[9px] font-bold text-slate-500 uppercase tracking-tighter">{formatDistanceToNow(new Date(prayer.createdAt))} ago</p>
                                            </div>
                                        </div>
                                        <div className="bg-slate-800 px-3 py-1 rounded-full flex items-center gap-2">
                                            <span className="text-[9px] font-black text-primary tabular-nums">{prayer.prayedCount}</span>
                                            <span className="text-[7px] font-black text-slate-500 uppercase tracking-widest">intercessions</span>
                                        </div>
                                    </div>
                                    <p className="text-sm text-slate-300 leading-relaxed font-medium italic">"{prayer.content}"</p>
                                    <button
                                        onClick={() => handlePray(prayer.id)}
                                        className="w-full py-3 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center gap-3 group hover:bg-primary/90 transition-all duration-500 hover:border-indigo-400 shadow-xl text-primary-foreground"
                                    >
                                        <Check className="w-4 h-4 text-emerald-400 group-hover:text-white group-hover:scale-125 transition-all" />
                                        <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest group-hover:text-white">I prayed for this</span>
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Footer Insight */}
                <div className="px-10 py-12 text-center opacity-30 select-none pointer-events-none">
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] italic">Behold, how good and how pleasant it is for brethren to dwell together in unity!</p>
                </div>
            </div>
        </HubErrorBoundary>
    );
}
