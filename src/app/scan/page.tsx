"use client";

import { Suspense, useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
    Loader2,
    ShieldCheck,
    Phone,
    CheckCircle2,
    Users,
    MessageCircle,
    ArrowRight
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { publicIdentifyScanTarget } from "@/app/actions/qr";
import { publicMemberSearch, publicCheckIn } from "@/app/actions/qr";
import { publicJoinDepartment } from "@/app/actions/units";

function ScanPageContent() {
    const searchParams = useSearchParams();
    const targetCode = searchParams.get("t");
    const router = useRouter();

    const [loadingTarget, setLoadingTarget] = useState(true);
    const [targetInfo, setTargetInfo] = useState<any>(null);
    const [error, setError] = useState("");

    const [step, setStep] = useState<"search" | "results" | "success">("search");
    const [query, setQuery] = useState("");
    const [searching, setSearching] = useState(false);

    // For members
    const [membersList, setMembersList] = useState<any[]>([]);
    const [selectedMember, setSelectedMember] = useState<string | null>(null);
    const [processing, setProcessing] = useState(false);

    useEffect(() => {
        if (!targetCode) {
            setError("Invalid QR Code Link");
            setLoadingTarget(false);
            return;
        }

        // Identify what the QR code points to
        publicIdentifyScanTarget(targetCode).then(res => {
            if (res.success && res.type !== "MEMBER" && res.type !== "UNKNOWN") {
                setTargetInfo(res);
            } else {
                setError("This QR code is not supported for public check-in.");
            }
            setLoadingTarget(false);
        }).catch(() => {
            setError("Failed to load QR code details.");
            setLoadingTarget(false);
        });
    }, [targetCode]);

    const handleSearch = async () => {
        if (!query.trim() || query.trim().length < 4 || !targetInfo?.details?.tenantId) return;
        setSearching(true);

        try {
            const data = await publicMemberSearch(query.trim(), targetInfo.details.tenantId);
            const all = [...data.results, ...data.households];
            setMembersList(all);
            if (all.length === 1) setSelectedMember(all[0].id);
            setStep("results");
        } catch (e) {
            console.error(e);
        } finally {
            setSearching(false);
        }
    };

    const handleAction = async () => {
        if (!selectedMember || !targetInfo) return;
        setProcessing(true);

        try {
            if (targetInfo.type === "EVENT") {
                await publicCheckIn([selectedMember], targetInfo.details.tenantId);
            } else if (targetInfo.type === "DEPARTMENT") {
                await publicJoinDepartment(targetInfo.id, selectedMember);
            }
            setStep("success");
        } catch (e) {
            console.error(e);
            setError("Something went wrong processing your request.");
        } finally {
            setProcessing(false);
        }
    };

    if (loadingTarget) {
        return (
            <div className="min-h-screen bg-[#020617] flex flex-col items-center justify-center text-white space-y-4">
                <Loader2 className="w-10 h-10 text-primary animate-spin" />
                <p className="text-slate-400 animate-pulse font-medium">Reading QR Code...</p>
            </div>
        );
    }

    if (error || !targetInfo) {
        return (
            <div className="min-h-screen bg-[#020617] flex flex-col items-center justify-center text-white p-6 text-center space-y-4">
                <div className="w-20 h-20 bg-slate-800 rounded-full flex items-center justify-center">
                    <ShieldCheck className="w-10 h-10 text-slate-500" />
                </div>
                <h1 className="text-2xl font-black">{error}</h1>
                <p className="text-slate-500 text-sm">Please ask an administrator for the correct link.</p>
                <button onClick={() => router.push("/")} className="mt-8 text-primary text-sm font-bold">Go to Homepage</button>
            </div>
        );
    }

    const isDepartment = targetInfo.type === "DEPARTMENT";
    const actionLabel = isDepartment ? "Join Department" : "Check In to Event";
    const displayTitle = targetInfo.name;

    return (
        <div className="min-h-screen bg-[#020617] text-white flex flex-col items-center justify-center p-6 relative overflow-hidden">
            <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-primary/5 blur-[120px] rounded-full text-primary-foreground" />
            <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-purple-600/5 blur-[120px] rounded-full text-white" />

            <div className="max-w-md w-full relative z-10">
                <AnimatePresence mode="wait">

                    {/* Search Step */}
                    {step === "search" && (
                        <motion.div key="search" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} className="space-y-8 text-center">
                            <div className="space-y-4">
                                <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-2xl shadow-indigo-500/20 mb-2">
                                    {isDepartment ? <Users className="w-10 h-10 text-white" /> : <CheckCircle2 className="w-10 h-10 text-white" />}
                                </div>
                                <h1 className="text-3xl font-black">{actionLabel}</h1>
                                <p className="text-indigo-300 font-bold text-lg">{displayTitle}</p>
                            </div>

                            <div className="bg-slate-900/50 p-6 rounded-[2rem] border border-white/5 backdrop-blur-xl">
                                <p className="text-slate-400 text-sm mb-6">Enter your phone number to continue</p>

                                <div className="space-y-4">
                                    <div className="relative">
                                        <Phone className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                                        <input
                                            type="tel"
                                            autoFocus
                                            value={query}
                                            onChange={e => setQuery(e.target.value)}
                                            onKeyDown={e => e.key === "Enter" && handleSearch()}
                                            placeholder="Phone number..."
                                            className="w-full bg-slate-800 border border-slate-700 rounded-2xl pl-14 pr-6 py-4 text-lg font-semibold focus:outline-none focus:ring-2 focus:ring-primary transition-all placeholder:text-slate-600"
                                        />
                                    </div>
                                    <button
                                        onClick={handleSearch}
                                        disabled={searching || query.length < 4}
                                        className="w-full py-4 bg-white text-slate-950 rounded-2xl font-black text-sm uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-slate-200 transition-all active:scale-95 disabled:opacity-50"
                                    >
                                        {searching ? <Loader2 className="w-5 h-5 animate-spin" /> : "CONTINUE"}
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {/* Results Step */}
                    {step === "results" && (
                        <motion.div key="results" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                            <button onClick={() => setStep("search")} className="text-slate-500 flex items-center gap-2 text-sm font-bold hover:text-white transition-colors">
                                ← Back
                            </button>

                            {membersList.length === 0 ? (
                                <div className="text-center py-8 space-y-6 bg-slate-900/50 rounded-[2rem] border border-white/5">
                                    <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mx-auto">
                                        <Users className="w-8 h-8 text-slate-500" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-lg">Record Not Found</h3>
                                        <p className="text-sm text-slate-400 mt-2 px-6">We couldn't find a member record with that phone number. Try again or check in at the front desk to register.</p>
                                    </div>
                                    <button onClick={() => setStep("search")} className="px-6 py-2 bg-slate-800 rounded-full text-sm font-bold hover:bg-slate-700">Try Different Number</button>
                                </div>
                            ) : (
                                <div className="space-y-6 bg-slate-900/50 rounded-[2rem] border border-white/5 p-6 backdrop-blur-xl">
                                    <div className="text-center space-y-1">
                                        <h3 className="font-bold text-lg">Confirm Your Record</h3>
                                        <p className="text-xs text-slate-400">Select yourself to continue</p>
                                    </div>
                                    <div className="space-y-2">
                                        {membersList.map(member => (
                                            <button
                                                key={member.id}
                                                onClick={() => setSelectedMember(member.id)}
                                                className={`w-full p-4 rounded-xl border flex items-center gap-4 transition-all text-left ${selectedMember === member.id ? "bg-primary border-primary ring-2 ring-primary/50" : "bg-slate-800 border-slate-700"}`}
                                            >
                                                <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center font-bold text-white">
                                                    {member.firstName[0]}
                                                </div>
                                                <div className="flex-1">
                                                    <p className="font-bold text-sm text-white">{member.firstName} {member.lastName}</p>
                                                </div>
                                                {selectedMember === member.id && <CheckCircle2 className="w-5 h-5 text-white" />}
                                            </button>
                                        ))}
                                    </div>
                                    <button
                                        onClick={handleAction}
                                        disabled={!selectedMember || processing}
                                        className="w-full py-4 bg-primary text-primary-foreground rounded-xl font-black text-sm uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-primary/90 transition-all active:scale-95 disabled:opacity-50"
                                    >
                                        {processing ? <Loader2 className="w-5 h-5 animate-spin" /> : "CONFIRM & GO"}
                                    </button>
                                </div>
                            )}
                        </motion.div>
                    )}

                    {/* Success Step */}
                    {step === "success" && (
                        <motion.div key="success" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center space-y-8 bg-slate-900/50 p-8 rounded-[2.5rem] border border-white/5 backdrop-blur-xl">
                            <div className="inline-flex">
                                <div className="absolute inset-0 bg-emerald-500/20 blur-2xl rounded-full scale-110 text-white" />
                                <div className="w-24 h-24 bg-emerald-500/10 rounded-full flex items-center justify-center border border-emerald-500/30 relative">
                                    <CheckCircle2 className="w-12 h-12 text-emerald-500" />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <h2 className="text-3xl font-black">Success!</h2>
                                <p className="text-slate-400">{isDepartment ? `You've been added to ${displayTitle}` : `Checked in to ${displayTitle}`}</p>
                            </div>

                            {/* WhatsApp Link Condition */}
                            {isDepartment && targetInfo.details?.whatsappLink && (
                                <div className="pt-4 border-t border-slate-800/50 mt-6 pt-6">
                                    <p className="text-sm font-bold text-slate-300 mb-4">Final step: Join the group chat!</p>
                                    <a
                                        href={targetInfo.details.whatsappLink}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="w-full py-4 bg-emerald-600 text-white rounded-xl font-black text-sm uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-emerald-500 transition-all active:scale-95 shadow-xl shadow-emerald-900/20"
                                    >
                                        <MessageCircle className="w-5 h-5" /> JOIN WHATSAPP
                                    </a>
                                </div>
                            )}

                            {!isDepartment && (
                                <button onClick={() => router.push("/")} className="text-slate-500 text-sm font-bold hover:text-white flex items-center justify-center gap-1 mx-auto mt-6">
                                    Done <ArrowRight className="w-4 h-4" />
                                </button>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}

export default function GenericScanPage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-[#020617] flex items-center justify-center"><Loader2 className="w-10 h-10 text-primary animate-spin" /></div>}>
            <ScanPageContent />
        </Suspense>
    );
}
