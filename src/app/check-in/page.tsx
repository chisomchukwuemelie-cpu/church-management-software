"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import {
    Search,
    CheckCircle2,
    UserPlus,
    Phone,
    Users,
    Loader2,
    ArrowLeft,
    ShieldCheck,
    Sparkles,
    ChevronRight,
    RotateCcw
} from "lucide-react";
import { publicMemberSearch, publicCheckIn, publicQuickRegister } from "@/app/actions/qr";
import { motion, AnimatePresence } from "framer-motion";
import { QRCodeSVG } from "qrcode.react";

type SearchResult = {
    id: string;
    firstName: string;
    lastName: string;
    avatar: string | null;
    memberCode: string | null;
    phone: string | null;
    gender: string | null;
    householdId: string | null;
};

type Step = "search" | "results" | "checking" | "success" | "register";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function PublicCheckInContent() {
    const searchParams = useSearchParams();
    const tenantId = searchParams.get("tenantId");

    const [step, setStep] = useState<Step>("search");
    const [query, setQuery] = useState("");
    const [searching, setSearching] = useState(false);
    const [results, setResults] = useState<SearchResult[]>([]);
    const [familyMembers, setFamilyMembers] = useState<SearchResult[]>([]);
    const [selected, setSelected] = useState<Set<string>>(new Set());
    const [checkedInNames, setCheckedInNames] = useState<string[]>([]);
    const [eventName, setEventName] = useState("");
    const [checkingIn, setCheckingIn] = useState(false);

    // Registration form
    const [regForm, setRegForm] = useState({ firstName: "", lastName: "", phone: "", gender: "" });
    const [registering, setRegistering] = useState(false);
    const [newMemberCode, setNewMemberCode] = useState("");

    const inputRef = useRef<HTMLInputElement>(null);
    const inactivityTimer = useRef<NodeJS.Timeout | null>(null);

    // Auto-reset after 20s of inactivity (kiosk mode)
    const resetInactivityTimer = useCallback(() => {
        if (inactivityTimer.current) clearTimeout(inactivityTimer.current);
        if (step === "success") {
            inactivityTimer.current = setTimeout(() => {
                resetKiosk();
            }, 15000);
        }
    }, [step]);

    useEffect(() => {
        resetInactivityTimer();
        return () => { if (inactivityTimer.current) clearTimeout(inactivityTimer.current); };
    }, [step, resetInactivityTimer]);

    const resetKiosk = () => {
        setStep("search");
        setQuery("");
        setResults([]);
        setFamilyMembers([]);
        setSelected(new Set());
        setCheckedInNames([]);
        setEventName("");
        setRegForm({ firstName: "", lastName: "", phone: "", gender: "" });
        setNewMemberCode("");
        setTimeout(() => inputRef.current?.focus(), 100);
    };

    const handleSearch = async () => {
        if (!query.trim() || query.trim().length < 2 || !tenantId) return;
        setSearching(true);

        const data = await publicMemberSearch(query.trim(), tenantId);
        const allResults = [...data.results, ...data.households];

        if (allResults.length === 0) {
            setResults([]);
            setFamilyMembers([]);
            setStep("results"); // Show "not found" state
        } else {
            setResults(data.results);
            setFamilyMembers(data.households);
            // Pre-select the primary results
            setSelected(new Set(data.results.map(m => m.id)));
            setStep("results");
        }
        setSearching(false);
    };

    const toggleSelect = (id: string) => {
        setSelected(prev => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });
    };

    const handleCheckIn = async () => {
        if (selected.size === 0 || !tenantId) return;
        setCheckingIn(true);
        setStep("checking");

        const res = await publicCheckIn([...selected], tenantId);
        if (res.success && res.checkedIn) {
            setCheckedInNames(res.checkedIn.map(m => m.name));
            setEventName(res.eventName || "Today's Service");
            setStep("success");
        } else {
            setStep("results");
        }
        setCheckingIn(false);
    };

    const handleRegister = async () => {
        if (!regForm.firstName || !regForm.phone || !tenantId) return;
        setRegistering(true);

        const res = await publicQuickRegister(regForm, tenantId);
        if (res.success) {
            setNewMemberCode(res.memberCode || "");
            setCheckedInNames([`${regForm.firstName} ${regForm.lastName}`]);
            setEventName("Today's Service");
            setStep("success");
        }
        setRegistering(false);
    };

    const allMembers = [...results, ...familyMembers];

    if (!tenantId) {
        return (
            <div className="min-h-screen bg-[#020617] text-white flex flex-col items-center justify-center p-6 text-center">
                <div className="w-20 h-20 bg-slate-800 rounded-[2rem] flex items-center justify-center mx-auto mb-6">
                    <ShieldCheck className="w-10 h-10 text-slate-500" />
                </div>
                <h1 className="text-2xl font-black">Invalid Check-In Link</h1>
                <p className="text-slate-500 mt-2">Please scan a valid church QR code to check in.</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#020617] text-white flex flex-col items-center justify-center p-6 relative overflow-hidden selection:bg-indigo-500/30">
            {/* Background Elements */}
            <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-primary/5 blur-[120px] rounded-full text-primary-foreground" />
            <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-purple-600/5 blur-[120px] rounded-full text-white" />

            <div className="max-w-lg w-full relative z-10">
                <AnimatePresence mode="wait">

                    {/* STEP 1: Phone/Name Search */}
                    {step === "search" && (
                        <motion.div
                            key="search"
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="space-y-10 text-center"
                        >
                            {/* Hero */}
                            <div className="space-y-6">
                                <div className="relative inline-block">
                                    <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full scale-150 animate-pulse text-primary-foreground" />
                                    <div className="w-24 h-24 bg-gradient-to-br from-indigo-500 to-indigo-700 rounded-[2rem] flex items-center justify-center relative shadow-2xl shadow-indigo-500/40">
                                        <ShieldCheck className="w-12 h-12 text-white" />
                                    </div>
                                </div>
                                <div>
                                    <h1 className="text-4xl font-black tracking-tight">CHECK IN</h1>
                                    <p className="text-slate-400 mt-2 font-medium">Enter your phone number or name to check in</p>
                                </div>
                            </div>

                            {/* Search Input */}
                            <div className="space-y-4">
                                <div className="relative">
                                    <Phone className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                                    <input
                                        ref={inputRef}
                                        autoFocus
                                        value={query}
                                        onChange={e => setQuery(e.target.value)}
                                        onKeyDown={e => e.key === "Enter" && handleSearch()}
                                        placeholder="Phone number or name..."
                                        className="w-full bg-slate-800/50 border border-slate-700/50 rounded-2xl pl-14 pr-6 py-5 text-lg font-semibold focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all placeholder:text-slate-600"
                                    />
                                </div>

                                <button
                                    onClick={handleSearch}
                                    disabled={searching || query.trim().length < 2}
                                    className="w-full py-5 bg-white text-slate-950 rounded-2xl font-black text-sm uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-slate-200 transition-all active:scale-95 shadow-2xl shadow-white/10 disabled:opacity-50"
                                >
                                    {searching ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Search className="w-5 h-5" /> FIND ME</>}
                                </button>
                            </div>

                            {/* I'm New Here */}
                            <button
                                onClick={() => setStep("register")}
                                className="text-primary text-sm font-bold hover:text-indigo-300 transition-colors flex items-center gap-2 mx-auto"
                            >
                                <UserPlus className="w-4 h-4" /> I&apos;m new here
                            </button>
                        </motion.div>
                    )}

                    {/* STEP 2: Results / Family Select */}
                    {step === "results" && (
                        <motion.div
                            key="results"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="space-y-6"
                        >
                            <button onClick={resetKiosk} className="text-slate-500 flex items-center gap-2 text-sm font-bold hover:text-white transition-colors">
                                <ArrowLeft className="w-4 h-4" /> Back to Search
                            </button>

                            {allMembers.length === 0 ? (
                                // Not Found
                                <div className="text-center space-y-8 py-8">
                                    <div className="w-20 h-20 bg-slate-800 rounded-[2rem] flex items-center justify-center mx-auto">
                                        <Search className="w-10 h-10 text-slate-600" />
                                    </div>
                                    <div>
                                        <h2 className="text-2xl font-black">No results found</h2>
                                        <p className="text-slate-400 mt-2">We couldn&apos;t find anyone matching &ldquo;{query}&rdquo;</p>
                                    </div>
                                    <button
                                        onClick={() => {
                                            setRegForm({ ...regForm, phone: /^\d+$/.test(query) ? query : "", firstName: /^\d+$/.test(query) ? "" : query, lastName: "", gender: "" });
                                            setStep("register");
                                        }}
                                        className="w-full py-5 bg-primary text-primary-foreground rounded-2xl font-black text-sm uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-primary/90 transition-all active:scale-95"
                                    >
                                        <UserPlus className="w-5 h-5" /> Let&apos;s Get You Set Up
                                    </button>
                                </div>
                            ) : (
                                // Found Members
                                <>
                                    <div>
                                        <h2 className="text-xl font-black">Select who&apos;s checking in</h2>
                                        <p className="text-slate-500 text-sm mt-1">Tap to select, then check in</p>
                                    </div>

                                    {/* Primary results */}
                                    <div className="space-y-2">
                                        {results.map(member => (
                                            <button
                                                key={member.id}
                                                onClick={() => toggleSelect(member.id)}
                                                className={`w-full p-5 rounded-2xl border flex items-center gap-4 transition-all text-left ${selected.has(member.id)
                                                    ? "bg-primary/20 border-primary ring-1 ring-primary"
                                                    : "bg-slate-800/30 border-slate-700/50 hover:border-slate-600"
                                                    }`}
                                            >
                                                <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-lg font-black ${selected.has(member.id) ? "bg-primary text-primary-foreground" : "bg-slate-700 text-slate-300"}`}>
                                                    {member.firstName[0]}
                                                </div>
                                                <div className="flex-1">
                                                    <p className="font-bold text-white">{member.firstName} {member.lastName}</p>
                                                    {member.phone && <p className="text-xs text-slate-500">{member.phone}</p>}
                                                </div>
                                                {selected.has(member.id) && <CheckCircle2 className="w-6 h-6 text-primary" />}
                                            </button>
                                        ))}
                                    </div>

                                    {/* Family / Household Members */}
                                    {familyMembers.length > 0 && (
                                        <div className="space-y-2">
                                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2 ml-2">
                                                <Users className="w-3.5 h-3.5" /> Family Members
                                            </p>
                                            {familyMembers.map(member => (
                                                <button
                                                    key={member.id}
                                                    onClick={() => toggleSelect(member.id)}
                                                    className={`w-full p-4 rounded-2xl border flex items-center gap-4 transition-all text-left ${selected.has(member.id)
                                                        ? "bg-primary/15 border-primary/50"
                                                        : "bg-slate-800/20 border-slate-700/30 hover:border-slate-600"
                                                        }`}
                                                >
                                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-black ${selected.has(member.id) ? "bg-primary text-primary-foreground" : "bg-slate-700/50 text-slate-400"}`}>
                                                        {member.firstName[0]}
                                                    </div>
                                                    <div className="flex-1">
                                                        <p className="font-bold text-slate-300 text-sm">{member.firstName} {member.lastName}</p>
                                                    </div>
                                                    {selected.has(member.id) && <CheckCircle2 className="w-5 h-5 text-primary" />}
                                                </button>
                                            ))}
                                        </div>
                                    )}

                                    {/* Check In Button */}
                                    <button
                                        onClick={handleCheckIn}
                                        disabled={selected.size === 0}
                                        className="w-full py-5 bg-white text-slate-950 rounded-2xl font-black text-sm uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-slate-200 transition-all active:scale-95 shadow-2xl shadow-white/10 disabled:opacity-50"
                                    >
                                        CHECK IN ({selected.size}) <ChevronRight className="w-5 h-5" />
                                    </button>
                                </>
                            )}
                        </motion.div>
                    )}

                    {/* STEP 3: Checking In Animation */}
                    {step === "checking" && (
                        <motion.div
                            key="checking"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="text-center py-20 space-y-6"
                        >
                            <div className="w-20 h-20 bg-primary/20 rounded-[2rem] flex items-center justify-center mx-auto animate-pulse text-primary-foreground">
                                <Loader2 className="w-10 h-10 text-primary animate-spin" />
                            </div>
                            <p className="text-xl font-black text-white">Checking you in...</p>
                        </motion.div>
                    )}

                    {/* STEP 4: Success */}
                    {step === "success" && (
                        <motion.div
                            key="success"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="text-center space-y-8"
                        >
                            <div className="relative inline-block">
                                <div className="absolute inset-0 bg-emerald-500/20 blur-3xl rounded-full scale-150 text-white" />
                                <div className="w-28 h-28 bg-emerald-500/10 rounded-[2.5rem] flex items-center justify-center mx-auto border border-emerald-500/20 relative">
                                    <CheckCircle2 className="w-14 h-14 text-emerald-500" />
                                </div>
                            </div>

                            <div className="space-y-3">
                                <h1 className="text-4xl font-black tracking-tight">YOU&apos;RE IN!</h1>
                                <p className="text-slate-400">{eventName}</p>
                            </div>

                            {/* Checked-in names */}
                            <div className="space-y-2">
                                {checkedInNames.map((name, i) => (
                                    <div key={i} className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-sm font-bold mx-1 text-white">
                                        <CheckCircle2 className="w-4 h-4" /> {name}
                                    </div>
                                ))}
                            </div>

                            {/* QR Code for new registrations */}
                            {newMemberCode && (
                                <div className="p-6 bg-slate-900/60 rounded-[2rem] border border-white/10 space-y-3">
                                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Your Member Code</p>
                                    <div className="bg-white p-3 rounded-xl inline-block shadow-xl">
                                        <QRCodeSVG value={newMemberCode} size={140} level="H" fgColor="#1e1b4b" />
                                    </div>
                                    <p className="text-xs text-slate-400 font-mono">{newMemberCode}</p>
                                </div>
                            )}

                            {/* Auto-reset notice */}
                            <p className="text-xs text-slate-600">This screen will reset automatically</p>

                            <button
                                onClick={resetKiosk}
                                className="w-full py-5 bg-slate-800/50 text-white rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-slate-800 transition-all"
                            >
                                <RotateCcw className="w-4 h-4" /> Check In Another Person
                            </button>
                        </motion.div>
                    )}

                    {/* STEP 5: Quick Registration (Not Found / I'm New) */}
                    {step === "register" && (
                        <motion.div
                            key="register"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="space-y-8"
                        >
                            <button onClick={resetKiosk} className="text-slate-500 flex items-center gap-2 text-sm font-bold hover:text-white transition-colors">
                                <ArrowLeft className="w-4 h-4" /> Back
                            </button>

                            <div className="flex items-center gap-5">
                                <div className="w-14 h-14 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                                    <Sparkles className="w-7 h-7 text-white" />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-black">Welcome!</h2>
                                    <p className="text-slate-500 text-sm">Let&apos;s get you set up — just a few details</p>
                                </div>
                            </div>

                            <div className="space-y-5 bg-slate-900/40 backdrop-blur-2xl p-8 rounded-[2rem] border border-white/5">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-2">First Name *</label>
                                        <input
                                            value={regForm.firstName}
                                            onChange={e => setRegForm({ ...regForm, firstName: e.target.value })}
                                            placeholder="First Name"
                                            className="w-full bg-slate-800/50 border border-slate-700/50 rounded-xl px-4 py-4 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all placeholder:text-slate-600"
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-2">Last Name</label>
                                        <input
                                            value={regForm.lastName}
                                            onChange={e => setRegForm({ ...regForm, lastName: e.target.value })}
                                            placeholder="Last Name"
                                            className="w-full bg-slate-800/50 border border-slate-700/50 rounded-xl px-4 py-4 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all placeholder:text-slate-600"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-1">
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-2">Phone Number *</label>
                                    <input
                                        value={regForm.phone}
                                        onChange={e => setRegForm({ ...regForm, phone: e.target.value })}
                                        placeholder="+234 800 000 0000"
                                        type="tel"
                                        className="w-full bg-slate-800/50 border border-slate-700/50 rounded-xl px-4 py-4 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all placeholder:text-slate-600"
                                    />
                                </div>

                                <div className="space-y-1">
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-2">Gender</label>
                                    <div className="grid grid-cols-2 gap-3">
                                        <button
                                            type="button"
                                            onClick={() => setRegForm({ ...regForm, gender: "MALE" })}
                                            className={`py-3 rounded-xl text-sm font-bold transition-all ${regForm.gender === "MALE" ? "bg-primary text-primary-foreground" : "bg-slate-800/50 text-slate-400 border border-slate-700/50 hover:border-slate-600"}`}
                                        >
                                            Male
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setRegForm({ ...regForm, gender: "FEMALE" })}
                                            className={`py-3 rounded-xl text-sm font-bold transition-all ${regForm.gender === "FEMALE" ? "bg-primary text-primary-foreground" : "bg-slate-800/50 text-slate-400 border border-slate-700/50 hover:border-slate-600"}`}
                                        >
                                            Female
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <button
                                onClick={handleRegister}
                                disabled={registering || !regForm.firstName || !regForm.phone}
                                className="w-full py-5 bg-white text-slate-950 rounded-2xl font-black text-sm uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-slate-200 transition-all active:scale-95 shadow-2xl shadow-white/10 disabled:opacity-50"
                            >
                                {registering ? <Loader2 className="w-5 h-5 animate-spin" /> : <><CheckCircle2 className="w-5 h-5" /> CHECK IN</>}
                            </button>
                        </motion.div>
                    )}

                </AnimatePresence>
            </div>
        </div>
    );
}

export default function PublicCheckInPage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-[#020617] flex items-center justify-center"><Loader2 className="w-10 h-10 text-primary animate-spin" /></div>}>
            <PublicCheckInContent />
        </Suspense>
    );
}
