"use client";

import { useState, useEffect, useCallback } from "react";
import {
    BookOpen,
    ChevronLeft,
    ChevronRight,
    Search,
    Loader2,
    X,
    CheckCircle2,
    Circle,
    Award,
    TrendingUp,
    Bookmark,
    ArrowRight
} from "lucide-react";
import {
    getReadingPlans,
    getMemberReadingProgress,
    joinReadingPlan,
    markDayComplete
} from "@/app/actions/bible-plans";
import { toast } from "sonner";

const BOOKS = [
    "Genesis", "Exodus", "Leviticus", "Numbers", "Deuteronomy", "Joshua", "Judges", "Ruth",
    "1 Samuel", "2 Samuel", "1 Kings", "2 Kings", "1 Chronicles", "2 Chronicles", "Ezra",
    "Nehemiah", "Esther", "Job", "Psalms", "Proverbs", "Ecclesiastes", "Song of Solomon",
    "Isaiah", "Jeremiah", "Lamentations", "Ezekiel", "Daniel", "Hosea", "Joel", "Amos",
    "Obadiah", "Jonah", "Micah", "Nahum", "Habakkuk", "Zephaniah", "Haggai", "Zechariah",
    "Malachi", "Matthew", "Mark", "Luke", "John", "Acts", "Romans", "1 Corinthians",
    "2 Corinthians", "Galatians", "Ephesians", "Philippians", "Colossians",
    "1 Thessalonians", "2 Thessalonians", "1 Timothy", "2 Timothy", "Titus", "Philemon",
    "Hebrews", "James", "1 Peter", "2 Peter", "1 John", "2 John", "3 John", "Jude", "Revelation"
];


export default function BiblePage() {
    const [activeTab, setActiveTab] = useState<"reader" | "plans">("reader");
    const [book, setBook] = useState("John");
    const [chapter, setChapter] = useState(3);
    const [verses, setVerses] = useState<Array<{ verse: number; text: string }>>([]);
    const [loading, setLoading] = useState(true);
    const [showPicker, setShowPicker] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [chapterTitle, setChapterTitle] = useState("");

    // Plan state
    const [plans, setPlans] = useState<any[]>([]);
    const [myProgress, setMyProgress] = useState<any[]>([]);
    const [loadingPlans, setLoadingPlans] = useState(false);

    const handleData = useCallback((data: any, b: string, c: string | number) => {
        // Handle variations in Bible API response
        const reference = data.reference || data.Reference || `${b} ${c}`;
        const rawVerses = data.verses || data.Verses || [];

        if (Array.isArray(rawVerses) && rawVerses.length > 0) {
            setVerses(rawVerses.map((v: any) => ({
                verse: v.verse || v.Verse || 0,
                text: (v.text || v.Text || "").trim()
            })));
            setChapterTitle(reference);
        } else if (data.text || data.Text) {
            setVerses([{ verse: 1, text: (data.text || data.Text).trim() }]);
            setChapterTitle(reference);
        } else {
            console.error("Invalid Bible API structure:", data);
            setVerses([{ verse: 0, text: "Scripture could not be parsed. The API might have changed its format." }]);
            setChapterTitle(reference);
        }
    }, []);

    const fetchChapter = useCallback(async (b = book, c = chapter) => {
        setLoading(true);
        try {
            // Helper for fetch with timeout to prevent hanging on body download
            const fetchJsonWithTimeout = async (url: string, timeout = 5000) => {
                const controller = new AbortController();
                const id = setTimeout(() => controller.abort(), timeout);
                try {
                    const response = await fetch(url, { signal: controller.signal });
                    if (!response.ok) {
                        throw new Error(`HTTP error! status: ${response.status}`);
                    }
                    const data = await response.json();
                    clearTimeout(id);
                    return data;
                } catch (err) {
                    clearTimeout(id);
                    throw err;
                }
            };

            // 1. Try primary API (bolls.life)
            const bookId = BOOKS.indexOf(b) + 1;
            if (bookId > 0) {
                try {
                    const bollsUrl = `https://bolls.life/get-chapter/KJV/${bookId}/${c}/`;
                    const data = await fetchJsonWithTimeout(bollsUrl, 4000);

                    if (Array.isArray(data) && data.length > 0) {
                        setVerses(data.map((v: any) => ({
                            verse: v.verse || 0,
                            text: (v.text || "").replace(/<S>.*?<\/S>/g, "").replace(/<\/?[^>]+(>|$)/g, "").trim()
                        })));
                        setChapterTitle(`${b} ${c}`);
                        return;
                    }
                } catch (err) {
                    console.warn("Primary Bible API (bolls.life) failed, trying fallback...", err);
                }
            }

            // 2. Try fallback API (bible-api.com)
            try {
                const cleanRef = encodeURIComponent(`${b} ${c}`);
                const url = `https://bible-api.com/${cleanRef}?translation=kjv`;
                const data = await fetchJsonWithTimeout(url, 4000);

                handleData(data, b, c);
                return;
            } catch (err) {
                console.warn("Fallback Bible API failed...", err);
            }

            // 3. Try fallback API without translation param (as last resort)
            try {
                const cleanRef = b.trim().replace(/ /g, "+") + "+" + c;
                const url = `https://bible-api.com/${cleanRef}`;
                const data = await fetchJsonWithTimeout(url, 4000);

                handleData(data, b, c);
                return;
            } catch (err) {
                console.warn("All Bible APIs failed...", err);
            }

            throw new Error("Failed to fetch Bible data from all sources");

        } catch (err) {
            console.error("Bible Fetch Error:", err);
            setVerses([{
                verse: 0,
                text: "The ancient scrolls are temporarily unreachable. Please check your connection or try again later. The heavenly bandwidth might be crowded."
            }]);
            setChapterTitle(`${b} ${c}`);
        } finally {
            setLoading(false);
        }
    }, [book, chapter, handleData]);


    const fetchPlans = useCallback(async () => {
        setLoadingPlans(true);
        const [plansRes, progressRes] = await Promise.all([
            getReadingPlans(),
            getMemberReadingProgress()
        ]);
        if (plansRes.success) setPlans(plansRes.data || []);
        if (progressRes.success) setMyProgress(progressRes.data || []);
        setLoadingPlans(false);
    }, []);

    useEffect(() => {
        if (activeTab === "reader") fetchChapter();
        if (activeTab === "plans") fetchPlans();
    }, [activeTab, fetchChapter, fetchPlans]);

    const nextChapter = () => setChapter(c => c + 1);
    const prevChapter = () => { if (chapter > 1) setChapter(c => c - 1); };

    const selectBook = (b: string) => {
        setBook(b);
        setChapter(1);
        setShowPicker(false);
        setSearchTerm("");
    };

    const handleJoinPlan = async (planId: string) => {
        const res = await joinReadingPlan(planId);
        if (res.success) {
            toast.success("Joined plan successfully!");
            fetchPlans();
        }
    };

    const jumpToPlanDay = (passage: string) => {
        // Simple parser for "Book Chapter:Verse" or "Book Chapter"
        const parts = passage.split(" ");
        if (parts.length >= 2) {
            const b = parts.slice(0, -1).join(" ");
            const cStr = parts[parts.length - 1].split(":")[0];
            const c = parseInt(cStr);
            if (!isNaN(c)) {
                setBook(b);
                setChapter(c);
                setActiveTab("reader");
            }
        }
    };

    const filteredBooks = BOOKS.filter(b =>
        b.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="flex flex-col h-screen max-h-screen bg-[#020617] text-white">
            {/* Header & Tabs */}
            <div className="p-4 border-b border-white/5 bg-[#020617] sticky top-0 z-20 space-y-4">
                <div className="flex items-center justify-between">
                    <h1 className="text-xl font-black tracking-tighter flex items-center gap-2">
                        <Bookmark className="w-5 h-5 text-primary" />
                        SCRIPTORIUM
                    </h1>
                    <div className="flex bg-slate-900/50 p-1 rounded-xl border border-white/5">
                        <button
                            onClick={() => setActiveTab("reader")}
                            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${activeTab === "reader" ? "bg-primary text-primary-foreground shadow-lg" : "text-slate-400 hover:text-white"}`}
                        >
                            READER
                        </button>
                        <button
                            onClick={() => setActiveTab("plans")}
                            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${activeTab === "plans" ? "bg-primary text-primary-foreground shadow-lg" : "text-slate-400 hover:text-white"}`}
                        >
                            PLANS
                        </button>
                    </div>
                </div>

                {activeTab === "reader" && (
                    <button
                        onClick={() => setShowPicker(true)}
                        className="w-full text-left px-4 py-3 bg-slate-900/50 border border-white/5 rounded-2xl flex items-center justify-between group hover:border-indigo-500/50 transition-all font-serif italic text-lg"
                    >
                        <div className="flex items-center gap-2">
                            <BookOpen className="w-4 h-4 text-emerald-500" />
                            {book} {chapter}
                        </div>
                        <Search className="w-4 h-4 text-slate-500 group-hover:text-white transition-colors" />
                    </button>
                )}
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto scrollbar-hide pb-20">
                {activeTab === "reader" ? (
                    <div className="p-6 max-w-2xl mx-auto">
                        {loading ? (
                            <div className="flex flex-col items-center justify-center py-24 gap-4">
                                <Loader2 className="w-10 h-10 animate-spin text-primary" />
                                <p className="text-slate-500 text-sm font-bold uppercase tracking-widest animate-pulse">Summoning Scripture</p>
                            </div>
                        ) : (
                            <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
                                <h2 className="text-3xl font-serif font-black text-white mb-8 text-center italic">
                                    {chapterTitle}
                                </h2>
                                <div className="space-y-6 text-xl text-slate-200 leading-relaxed font-serif">
                                    {verses.map((v, i) => (
                                        <p key={i} className="relative pl-8">
                                            {v.verse > 0 && (
                                                <span className="absolute left-0 top-1 text-[10px] font-black text-primary/60 font-sans tracking-tighter">
                                                    {v.verse}
                                                </span>
                                            )}
                                            {v.text}
                                        </p>
                                    ))}
                                </div>

                                <div className="flex justify-between items-center mt-16 p-4 bg-slate-900/40 rounded-3xl border border-white/5">
                                    <button
                                        disabled={chapter <= 1}
                                        onClick={prevChapter}
                                        className="p-4 hover:bg-white/5 rounded-2xl disabled:opacity-20 transition-all group"
                                    >
                                        <ChevronLeft className="w-6 h-6 text-slate-400 group-hover:text-white" />
                                    </button>
                                    <div className="h-10 w-px bg-white/5" />
                                    <button
                                        onClick={nextChapter}
                                        className="p-4 hover:bg-white/5 rounded-2xl transition-all group"
                                    >
                                        <ChevronRight className="w-6 h-6 text-slate-400 group-hover:text-white" />
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="p-6 space-y-8 animate-in fade-in duration-700">
                        {/* 1. Active Progress Section */}
                        {myProgress.length > 0 && (
                            <div className="space-y-4">
                                <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] px-2">Your Active Journey</h3>
                                <div className="space-y-4">
                                    {myProgress.map((prog) => {
                                        const passages = JSON.parse(prog.plan.passages);
                                        const dailyScripture = passages.find((p: any) => p.day === prog.currentDay)?.reference || "Completed";
                                        const percent = Math.round((prog.completedDays.length / prog.plan.totalDays) * 100);

                                        return (
                                            <div key={prog.id} className="p-6 bg-gradient-to-br from-indigo-900/40 to-slate-900/40 border border-white/10 rounded-[2.5rem] relative overflow-hidden group">
                                                <div className="absolute top-0 right-0 p-6">
                                                    <Award className="w-12 h-12 text-white/5 group-hover:text-indigo-500/20 transition-colors" />
                                                </div>
                                                <div className="relative z-10 flex flex-col gap-4">
                                                    <div>
                                                        <h4 className="text-xl font-black text-white tracking-tight">{prog.plan.name}</h4>
                                                        <p className="text-slate-400 text-sm font-medium">Day {prog.currentDay} of {prog.plan.totalDays}</p>
                                                    </div>

                                                    <div className="flex items-center gap-3">
                                                        <div className="flex-1 h-2 bg-white/5 rounded-full overflow-hidden">
                                                            <div className="h-full bg-primary rounded-full transition-all duration-1000 text-primary-foreground" style={{ width: `${percent}%` }} />
                                                        </div>
                                                        <span className="text-xs font-black text-primary">{percent}%</span>
                                                    </div>

                                                    <button
                                                        onClick={() => jumpToPlanDay(dailyScripture)}
                                                        className="w-full py-4 bg-white text-foreground rounded-2xl font-black text-sm flex items-center justify-center gap-2 hover:bg-indigo-50 transition-all active:scale-95"
                                                    >
                                                        READ {dailyScripture.toUpperCase()}
                                                        <ArrowRight className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {/* 2. Browse Plans Section */}
                        <div className="space-y-4">
                            <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] px-2">Discover New Paths</h3>
                            <div className="grid grid-cols-1 gap-4">
                                {plans.filter(p => !myProgress.some(mp => mp.planId === p.id)).map((plan) => (
                                    <div key={plan.id} className="p-6 bg-slate-900/40 border border-white/5 rounded-[2rem] hover:border-indigo-500/30 transition-all">
                                        <h4 className="text-lg font-bold text-white mb-2">{plan.name}</h4>
                                        <p className="text-slate-400 text-sm mb-4 line-clamp-2">{plan.description}</p>
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2 text-[10px] font-black text-primary uppercase tracking-widest">
                                                <TrendingUp className="w-3 h-3" />
                                                {plan.totalDays} Days
                                            </div>
                                            <button
                                                onClick={() => handleJoinPlan(plan.id)}
                                                className="px-4 py-2 bg-primary/20 text-indigo-300 border border-primary/20 rounded-xl text-xs font-black hover:bg-primary/90 hover:text-primary-foreground transition-all"
                                            >
                                                START PATH
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Book Picker Overlay */}
            {showPicker && (
                <div className="absolute inset-0 z-50 bg-[#020617] flex flex-col animate-in fade-in slide-in-from-right duration-300">
                    <div className="p-4 border-b border-white/5 flex items-center gap-3">
                        <Search className="w-4 h-4 text-slate-500 shrink-0" />
                        <input
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Search scrolls..."
                            className="flex-1 bg-transparent text-white text-lg outline-none placeholder:text-slate-700 font-serif italic"
                            autoFocus
                        />
                        <button onClick={() => { setShowPicker(false); setSearchTerm(""); }}>
                            <X className="w-6 h-6 text-slate-500 hover:text-white" />
                        </button>
                    </div>
                    <div className="flex-1 overflow-y-auto p-4 scrollbar-hide">
                        <div className="grid grid-cols-2 gap-3">
                            {filteredBooks.map((b) => (
                                <button
                                    key={b}
                                    onClick={() => selectBook(b)}
                                    className={`text-left p-4 rounded-2xl text-sm font-bold tracking-tight transition-all border ${b === book
                                        ? "bg-primary border-primary text-primary-foreground shadow-lg shadow-indigo-500/20"
                                        : "bg-slate-900/50 border-white/5 text-slate-400 hover:bg-slate-800 hover:text-white"
                                        }`}
                                >
                                    {b}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
