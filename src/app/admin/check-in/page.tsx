"use client";

import { useState, useEffect, useRef } from "react";
import {
    QrCode,
    CheckCircle,
    XCircle,
    Scan,
    Users,
    RotateCcw,
    Clock,
    Volume2,
    Zap,
    ShieldCheck,
    Building2,
    ArrowRightCircle,
    Loader2,
    Share2,
    Link,
    Copy,
    ChevronDown,
    ChevronUp,
    ExternalLink
} from "lucide-react";
import { identifyScanTarget, processUniversalScan, getEventsForQR, getOrCreateTodaysService } from "@/app/actions/qr";
import { format } from "date-fns";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { useSession } from "next-auth/react";
import { QRCodeSVG } from "qrcode.react";

interface CheckedInMember {
    name: string;
    code: string;
    time: Date;
    status: string;
    targetName: string;
}

export default function UniversalCheckInKiosk() {
    const { data: session } = useSession();
    const [qrInput, setQrInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [lastResult, setLastResult] = useState<{ success: boolean; name?: string; message: string; type?: string } | null>(null);
    const [checkedIn, setCheckedIn] = useState<CheckedInMember[]>([]);
    const [events, setEvents] = useState<any[]>([]);
    const [quickServiceMode, setQuickServiceMode] = useState(false);
    const [headcount, setHeadcount] = useState({ total: 0, men: 0, women: 0, children: 0, teens: 0, visitors: 0 });
    const [shareOpen, setShareOpen] = useState(false);

    // Mode management
    const [activeTarget, setActiveTarget] = useState<any>(null); // Specific Event or Department

    const inputRef = useRef<HTMLInputElement>(null);

    // Shareable links
    const tenantId = (session?.user as any)?.tenantId || "";
    const baseUrl = typeof window !== "undefined" ? window.location.origin : "";
    const scanLinks = [
        {
            label: "First-Timer Registration",
            description: "New visitors scan this to register themselves",
            url: `${baseUrl}/first-timer?tenantId=${tenantId}`,
            color: "from-emerald-600 to-teal-600",
            bgLight: "bg-emerald-500/10",
            textColor: "text-emerald-400"
        },
        {
            label: "Self Check-In",
            description: "Members check themselves into today's service",
            url: `${baseUrl}/app/check-in`,
            color: "from-indigo-600 to-blue-600",
            bgLight: "bg-primary/10",
            textColor: "text-primary"
        },
        {
            label: "Camera Kiosk",
            description: "Tablet/phone kiosk with camera scanner",
            url: `${baseUrl}/admin/events/kiosk`,
            color: "from-purple-600 to-pink-600",
            bgLight: "bg-purple-500/10",
            textColor: "text-purple-400"
        },
        {
            label: "Usher Fast Pass Scanner",
            description: "Scan members' personal QR codes for instant check-in",
            url: `${baseUrl}/admin/check-in/scanner`,
            color: "from-rose-600 to-pink-600",
            bgLight: "bg-rose-500/10",
            textColor: "text-rose-400"
        },
        {
            label: "Public Check-In",
            description: "No login required — phone number search for anyone",
            url: `${baseUrl}/check-in?tenantId=${tenantId}`,
            color: "from-amber-600 to-orange-600",
            bgLight: "bg-amber-500/10",
            textColor: "text-amber-400"
        },
        {
            label: "Member Hub App",
            description: "Direct link to the church app module (login required)",
            url: `${baseUrl}/app`,
            color: "from-indigo-600 to-cyan-600",
            bgLight: "bg-primary/10",
            textColor: "text-primary"
        }
    ];

    const copyToClipboard = (text: string, label: string) => {
        navigator.clipboard.writeText(text);
        toast.success(`${label} link copied!`);
    };

    useEffect(() => {
        loadEvents();
    }, []);

    const loadEvents = async () => {
        const evs = await getEventsForQR();
        setEvents(evs);
    };

    // Auto-focus input
    useEffect(() => {
        const timer = setInterval(() => {
            if (inputRef.current && document.activeElement !== inputRef.current) {
                inputRef.current.focus();
            }
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    const handleScan = async (code: string) => {
        if (!code.trim() || loading) return;
        setLoading(true);
        setQrInput("");

        try {
            if (quickServiceMode) {
                // Quick Service Mode: Every scan is a member scan → auto-check-in to today's service
                const res = await processUniversalScan("__AUTO_SERVICE__", code.trim());

                if (res.success) {
                    setLastResult({
                        success: true,
                        name: res.memberName,
                        message: res.alreadyCheckedIn ? "Already checked in" : `Checked in to ${res.targetName} ✓`
                    });

                    if (!res.alreadyCheckedIn) {
                        const entry: CheckedInMember = {
                            name: res.memberName || "Unknown Member",
                            code: code.trim(),
                            time: new Date(),
                            status: "CONFIRMED",
                            targetName: res.targetName || "Service"
                        };
                        setCheckedIn(prev => [entry, ...prev].slice(0, 50));
                        setHeadcount(prev => ({ ...prev, total: prev.total + 1 }));
                    }
                    playSuccessSound();
                } else {
                    setLastResult({ success: false, message: res.error || "Scan failed" });
                    playErrorSound();
                }

            } else if (!activeTarget) {
                const targetRes = await identifyScanTarget(code.trim());
                if (targetRes.success && (targetRes.type === "EVENT" || targetRes.type === "DEPARTMENT")) {
                    setActiveTarget(targetRes);
                    setLastResult({
                        success: true,
                        name: targetRes.name,
                        message: `${targetRes.type} Selected ✓`,
                        type: targetRes.type
                    });
                    playSuccessSound();
                } else {
                    setLastResult({
                        success: false,
                        message: "Invalid target. Scan an Event or Department QR first."
                    });
                    playErrorSound();
                }
            } else {
                // We have a target, now we scan members
                const res = await processUniversalScan(activeTarget.qrCode || activeTarget.id, code.trim());

                if (res.success) {
                    setLastResult({
                        success: true,
                        name: res.memberName,
                        message: res.alreadyCheckedIn ? "Already checked in" : "Check-in successful ✓"
                    });

                    if (!res.alreadyCheckedIn) {
                        const entry: CheckedInMember = {
                            name: res.memberName || "Unknown Member",
                            code: code.trim(),
                            time: new Date(),
                            status: "CONFIRMED",
                            targetName: res.targetName || activeTarget.name
                        };
                        setCheckedIn(prev => [entry, ...prev].slice(0, 50));
                        setHeadcount(prev => ({ ...prev, total: prev.total + 1 }));
                    }
                    playSuccessSound();
                } else {
                    setLastResult({
                        success: false,
                        message: res.error || "Scan failed"
                    });
                    playErrorSound();
                }
            }
        } catch (err) {
            setLastResult({ success: false, message: "System error" });
            playErrorSound();
        } finally {
            setLoading(false);
            setTimeout(() => setLastResult(null), 3000);
        }
    };

    const playSuccessSound = () => {
        const audio = new Audio("https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3");
        audio.volume = 0.2;
        audio.play().catch(() => { });
    };

    const playErrorSound = () => {
        const audio = new Audio("https://assets.mixkit.co/active_storage/sfx/2873/2873-preview.mp3");
        audio.volume = 0.2;
        audio.play().catch(() => { });
    };

    return (
        <div className="min-h-screen bg-[#020617] flex flex-col font-sans selection:bg-indigo-500/30">
            {/* Share Scan Links Panel */}
            <div className="border-b border-white/5 bg-slate-900/20">
                <button
                    onClick={() => setShareOpen(!shareOpen)}
                    className="w-full px-8 py-4 flex items-center justify-between text-left hover:bg-white/5 transition-colors"
                >
                    <div className="flex items-center gap-3">
                        <Share2 className="w-5 h-5 text-primary" />
                        <span className="text-sm font-black text-white uppercase tracking-widest">Share Scan Links</span>
                        <span className="text-[10px] text-slate-500 font-bold">Print QR codes or share links with your congregation</span>
                    </div>
                    {shareOpen ? <ChevronUp className="w-5 h-5 text-slate-500" /> : <ChevronDown className="w-5 h-5 text-slate-500" />}
                </button>

                <AnimatePresence>
                    {shareOpen && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.3 }}
                            className="overflow-hidden"
                        >
                            <div className="px-8 pb-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                                {scanLinks.map((link) => (
                                    <div key={link.label} className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <h4 className={`text-sm font-black ${link.textColor}`}>{link.label}</h4>
                                                <p className="text-[10px] text-slate-500 mt-1">{link.description}</p>
                                            </div>
                                        </div>

                                        {/* QR Code */}
                                        <div className="flex justify-center">
                                            <div className="bg-white p-3 rounded-xl">
                                                <QRCodeSVG value={link.url} size={120} level="H" fgColor="#1e1b4b" />
                                            </div>
                                        </div>

                                        {/* URL + Actions */}
                                        <div className="bg-black/20 rounded-xl p-3 flex items-center gap-2">
                                            <p className="text-[10px] text-slate-400 font-mono truncate flex-1">{link.url}</p>
                                            <button
                                                onClick={() => copyToClipboard(link.url, link.label)}
                                                className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors shrink-0"
                                                title="Copy link"
                                            >
                                                <Copy className="w-3.5 h-3.5 text-white" />
                                            </button>
                                            <a
                                                href={link.url}
                                                target="_blank"
                                                rel="noopener"
                                                className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors shrink-0"
                                                title="Open in new tab"
                                            >
                                                <ExternalLink className="w-3.5 h-3.5 text-white" />
                                            </a>
                                        </div>

                                        {/* WhatsApp Share */}
                                        <a
                                            href={`https://wa.me/?text=${encodeURIComponent(`${link.label}: ${link.url}`)}`}
                                            target="_blank"
                                            rel="noopener"
                                            className="flex items-center justify-center gap-2 py-2 bg-emerald-600/20 hover:bg-emerald-600/30 rounded-xl text-xs font-bold transition-colors text-white"
                                        >
                                            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" /></svg>
                                            Share via WhatsApp
                                        </a>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Header Area */}
            <div className="p-8 border-b border-white/5 flex items-center justify-between bg-slate-900/40 backdrop-blur-xl">
                <div className="flex items-center gap-6">
                    <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/20 text-primary-foreground">
                        <Scan className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black text-white tracking-tighter uppercase italic">Universal Scan <span className="text-primary">v3.0</span></h1>
                        <p className="text-slate-500 font-bold text-[10px] uppercase tracking-widest flex items-center gap-2">
                            <ShieldCheck className="w-3 h-3" /> Secure Access Layer
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    {/* Quick Service Mode Toggle */}
                    <button
                        onClick={() => {
                            setQuickServiceMode(!quickServiceMode);
                            if (!quickServiceMode) {
                                setActiveTarget(null);
                                toast.success("Quick Service Mode: ON — Every scan = instant check-in");
                            } else {
                                toast.info("Quick Service Mode: OFF — Two-step scanning restored");
                            }
                        }}
                        className={`px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-widest transition-all border ${quickServiceMode
                            ? "bg-emerald-500 text-white border-emerald-400 shadow-lg shadow-emerald-500/30"
                            : "bg-white/5 text-slate-400 border-white/10 hover:bg-white/10"
                            }`}
                    >
                        <Zap className={`w-4 h-4 inline mr-2 ${quickServiceMode ? "fill-current" : ""}`} />
                        {quickServiceMode ? "Service Mode ON" : "Quick Service"}
                    </button>

                    {activeTarget && !quickServiceMode && (
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="flex items-center gap-4"
                        >
                            <div className="px-6 py-3 bg-white/5 border border-white/10 rounded-[1.5rem] flex items-center gap-4">
                                <div className="text-right">
                                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Tracking</p>
                                    <p className="text-sm font-black text-white italic truncate max-w-[150px]">{activeTarget.name}</p>
                                </div>
                                <div className="w-10 h-10 bg-primary/20 rounded-xl flex items-center justify-center text-primary-foreground">
                                    {activeTarget.type === "DEPARTMENT" ? <Building2 className="w-5 h-5 text-primary" /> : <Clock className="w-5 h-5 text-primary" />}
                                </div>
                            </div>

                            <button
                                onClick={() => { setActiveTarget(null); setLastResult(null); }}
                                className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-500 rounded-2xl hover:bg-rose-500 hover:text-white transition-all"
                            >
                                <RotateCcw className="w-5 h-5" />
                            </button>
                        </motion.div>
                    )}
                </div>
            </div>

            <div className="flex flex-1">
                {/* Main Scanning Center */}
                <div className="flex-1 flex flex-col items-center justify-center p-12 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-full bg-grid-white/[0.02] pointer-events-none" />

                    <motion.div
                        animate={{
                            borderColor: lastResult?.success ? "rgba(16, 185, 129, 0.5)" : lastResult?.success === false ? "rgba(244, 63, 94, 0.5)" : "rgba(79, 70, 229, 0.2)"
                        }}
                        className="relative z-10 w-[400px] h-[400px] rounded-[4rem] border-8 border-primary/20 flex flex-col items-center justify-center gap-8 bg-slate-900/40 backdrop-blur-3xl shadow-2xl transition-all duration-500"
                    >
                        <AnimatePresence mode="wait">
                            {loading ? (
                                <motion.div
                                    key="loading"
                                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                    className="flex flex-col items-center gap-4"
                                >
                                    <Loader2 className="w-20 h-20 text-primary animate-spin" />
                                    <p className="text-xs font-black text-primary uppercase tracking-widest animate-pulse">Syncing Database...</p>
                                </motion.div>
                            ) : lastResult ? (
                                <motion.div
                                    key="result"
                                    initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
                                    className="text-center space-y-4 p-8"
                                >
                                    {lastResult.success ? (
                                        <div className="w-24 h-24 bg-emerald-500/10 rounded-[2.5rem] flex items-center justify-center mx-auto mb-4 text-white">
                                            <CheckCircle className="w-12 h-12 text-emerald-500" />
                                        </div>
                                    ) : (
                                        <div className="w-24 h-24 bg-rose-500/10 rounded-[2.5rem] flex items-center justify-center mx-auto mb-4 text-white">
                                            <XCircle className="w-12 h-12 text-rose-500" />
                                        </div>
                                    )}
                                    <h2 className="text-2xl font-black text-white italic tracking-tight">{lastResult.name || "Error"}</h2>
                                    <p className={`text-xs font-black uppercase tracking-widest ${lastResult.success ? "text-emerald-400" : "text-rose-400"}`}>
                                        {lastResult.message}
                                    </p>
                                </motion.div>
                            ) : (
                                <motion.div
                                    key="idle"
                                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                    className="flex flex-col items-center gap-6"
                                >
                                    <div className="relative">
                                        <QrCode className="w-32 h-32 text-primary/20" />
                                        <motion.div
                                            animate={{ top: ["0%", "100%", "0%"] }}
                                            transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                                            className="absolute left-0 right-0 h-0.5 bg-primary shadow-[0_0_15px_rgba(79,70,229,1)] shadow-indigo-500 z-10 text-primary-foreground"
                                        />
                                    </div>
                                    <div className="text-center">
                                        <h2 className="text-xl font-black text-slate-400 uppercase tracking-widest">
                                            {quickServiceMode ? "Scan Member Card" : activeTarget ? "Scan Member Card" : "Scan Entity QR"}
                                        </h2>
                                        <p className="text-[10px] text-slate-600 font-bold mt-2 uppercase tracking-widest max-w-[200px] mx-auto">
                                            Position the QR code within the scanning frame
                                        </p>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Corner Accents */}
                        <div className="absolute top-8 left-8 w-10 h-10 border-t-4 border-l-4 border-white/10 rounded-tl-2xl" />
                        <div className="absolute top-8 right-8 w-10 h-10 border-t-4 border-r-4 border-white/10 rounded-tr-2xl" />
                        <div className="absolute bottom-8 left-8 w-10 h-10 border-b-4 border-l-4 border-white/10 rounded-bl-2xl" />
                        <div className="absolute bottom-8 right-8 w-10 h-10 border-b-4 border-r-4 border-white/10 rounded-br-2xl" />
                    </motion.div>

                    {/* Manual Input Field (Hidden or for Desktop use) */}
                    <div className="mt-12 w-full max-w-sm">
                        <input
                            ref={inputRef}
                            value={qrInput}
                            onChange={(e) => setQrInput(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && handleScan(qrInput)}
                            className="w-full bg-transparent border-0 text-transparent text-center focus:outline-none pointer-events-none select-none h-1"
                            autoFocus
                        />
                        <div className="flex flex-col items-center gap-4">
                            <div className="flex items-center gap-2 text-slate-700 animate-pulse">
                                <Zap className="w-4 h-4 fill-current" />
                                <span className="text-[10px] font-black uppercase tracking-[0.3em]">Scanner Active</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Live Feed Sidebar */}
                <div className="w-96 bg-slate-900/60 border-l border-white/5 flex flex-col backdrop-blur-3xl shadow-2xl">
                    <div className="p-8 border-b border-white/5 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <Users className="w-5 h-5 text-primary" />
                            <h3 className="text-xs font-black text-white uppercase tracking-widest">Live Feed</h3>
                        </div>
                        <span className="text-2xl font-black text-primary tabular-nums">{checkedIn.length}</span>
                    </div>

                    <div className="flex-1 overflow-y-auto p-6 space-y-4">
                        {checkedIn.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-full opacity-20 text-center space-y-4 grayscale">
                                <Scan className="w-12 h-12" />
                                <p className="text-[10px] font-black uppercase tracking-widest">Awaiting First Scan</p>
                            </div>
                        ) : (
                            <AnimatePresence initial={false}>
                                {checkedIn.map((entry, i) => (
                                    <motion.div
                                        key={`${entry.code}-${entry.time.getTime()}`}
                                        initial={{ opacity: 0, x: -20, scale: 0.95 }}
                                        animate={{ opacity: 1, x: 0, scale: 1 }}
                                        className="p-5 bg-white/5 border border-white/5 rounded-3xl flex items-center gap-4 hover:border-indigo-500/30 transition-all hover:bg-slate-800/40 group"
                                    >
                                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center font-black text-white shadow-lg shadow-indigo-900/20 group-hover:scale-110 transition-transform">
                                            {entry.name[0]}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="font-black text-white text-sm truncate">{entry.name}</p>
                                            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1">
                                                {entry.targetName} • {format(entry.time, "h:mm a")}
                                            </p>
                                        </div>
                                        <ArrowRightCircle className="w-5 h-5 text-slate-700 group-hover:text-indigo-500 transition-colors" />
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                        )}
                    </div>

                    {/* Live Headcount Stats */}
                    {checkedIn.length > 0 && (
                        <div className="p-6 border-t border-white/5">
                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Live Headcount</p>
                            <div className="grid grid-cols-3 gap-3">
                                {[
                                    { label: "Total", value: headcount.total, color: "text-primary" },
                                    { label: "Men", value: headcount.men, color: "text-blue-400" },
                                    { label: "Women", value: headcount.women, color: "text-pink-400" },
                                ].map(stat => (
                                    <div key={stat.label} className="text-center p-3 bg-white/5 rounded-2xl border border-white/5">
                                        <p className={`text-2xl font-black tabular-nums ${stat.color}`}>{stat.value}</p>
                                        <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mt-1">{stat.label}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="p-8 bg-slate-900/80 border-t border-white/5">
                        <div className="flex items-center gap-3 text-slate-500 group cursor-help transition-colors hover:text-primary/80">
                            <Volume2 className="w-4 h-4" />
                            <span className="text-[9px] font-black uppercase tracking-widest">Audio Feedback: Active</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
