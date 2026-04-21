"use client";

import { useState, useEffect, useCallback } from "react";
import { QrCode, CheckCircle2, MapPin, Loader2, Scan, Clock, Shield } from "lucide-react";
import { processUniversalScan } from "@/app/actions/qr";
import { toast } from "sonner";
import dynamic from "next/dynamic";

const MemberQRCode = dynamic(() => import("@/components/pwa/MemberQRCode"), { ssr: false });
const MemberBarcode = dynamic(() => import("@/components/pwa/MemberBarcode"), { ssr: false });

export default function SelfCheckInPage() {
    const [memberId, setMemberId] = useState<string | null>(null);
    const [memberName, setMemberName] = useState("");
    const [memberCode, setMemberCode] = useState("");
    const [loadingProfile, setLoadingProfile] = useState(true);
    const [checking, setChecking] = useState(false);
    const [checkedIn, setCheckedIn] = useState(false);
    const [checkedInTo, setCheckedInTo] = useState("");
    const [showQR, setShowQR] = useState(true);

    // Fetch member identity from session
    useEffect(() => {
        async function fetchMember() {
            try {
                const res = await fetch("/api/me");
                if (res.ok) {
                    const data = await res.json();
                    if (data.member) {
                        setMemberId(data.member.id);
                        setMemberName(`${data.member.firstName} ${data.member.lastName}`);
                        setMemberCode(data.member.memberCode || data.member.id);
                    }
                }
            } catch { /* will show fallback */ }
            finally { setLoadingProfile(false); }
        }
        fetchMember();
    }, []);

    const handleSelfCheckIn = useCallback(async () => {
        if (!memberCode || checking) return;
        setChecking(true);

        try {
            const res = await processUniversalScan("__AUTO_SERVICE__", memberCode);
            if (res.success) {
                setCheckedIn(true);
                setCheckedInTo(res.targetName || "Today's Service");
                toast.success(res.alreadyCheckedIn ? "You're already checked in!" : "Checked in successfully!");
            } else {
                toast.error(res.error || "Check-in failed");
            }
        } catch {
            toast.error("Check-in failed. Please try again.");
        } finally {
            setChecking(false);
        }
    }, [memberCode, checking]);

    return (
        <div className="flex flex-col min-h-screen bg-[#020617] text-white">
            {/* Header */}
            <div className="p-6 border-b border-white/5 bg-slate-900/40">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary rounded-2xl flex items-center justify-center text-primary-foreground">
                        <Scan className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <h1 className="text-lg font-black tracking-tight">Self Check-In</h1>
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                            <Clock className="w-3 h-3 inline mr-1" />
                            {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
                        </p>
                    </div>
                </div>
            </div>

            <div className="flex-1 flex flex-col items-center justify-center p-6 gap-8">
                {checkedIn ? (
                    /* Success State */
                    <div className="text-center space-y-6 animate-in fade-in zoom-in duration-500">
                        <div className="w-24 h-24 bg-emerald-500/10 rounded-[2.5rem] flex items-center justify-center mx-auto text-white">
                            <CheckCircle2 className="w-12 h-12 text-emerald-500" />
                        </div>
                        <div>
                            <h2 className="text-3xl font-black text-white mb-2">You&apos;re In!</h2>
                            <p className="text-slate-400 font-medium">
                                Welcome, <span className="text-white font-bold">{memberName}</span>
                            </p>
                            <p className="text-xs text-primary font-bold uppercase tracking-widest mt-2">
                                {checkedInTo}
                            </p>
                        </div>

                        <div className="p-6 bg-slate-900/60 rounded-3xl border border-white/5 space-y-4">
                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Your Membership Card</p>
                            {memberId && (
                                <div className="flex flex-col items-center gap-4">
                                    <div className="bg-white p-4 rounded-2xl">
                                        <MemberQRCode memberId={memberId} size={180} />
                                    </div>
                                    <MemberBarcode memberId={memberCode} />
                                </div>
                            )}
                        </div>
                    </div>
                ) : (
                    /* Pre-Check-In State */
                    <div className="text-center space-y-8 w-full max-w-sm">
                        {/* QR Display for Admin Scanning */}
                        <div className="space-y-4">
                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
                                Show this to the usher
                            </p>
                            {memberId ? (
                                <div className="p-8 bg-slate-900/60 rounded-[2.5rem] border border-white/10 flex flex-col items-center gap-6">
                                    {showQR ? (
                                        <div className="bg-white p-4 rounded-2xl shadow-xl">
                                            <MemberQRCode memberId={memberId} size={200} />
                                        </div>
                                    ) : (
                                        <MemberBarcode memberId={memberCode} width={2} height={60} />
                                    )}

                                    {/* Toggle QR/Barcode */}
                                    <button
                                        onClick={() => setShowQR(!showQR)}
                                        className="text-xs font-bold text-slate-500 hover:text-white transition-colors"
                                    >
                                        Switch to {showQR ? "Barcode" : "QR Code"}
                                    </button>

                                    <p className="text-sm font-bold text-white">{memberName}</p>
                                    <p className="text-[10px] text-slate-500 font-mono">{memberCode}</p>
                                </div>
                            ) : loadingProfile ? (
                                <div className="p-12 bg-slate-900/60 rounded-[2.5rem] border border-white/10 flex flex-col items-center gap-4">
                                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                                    <p className="text-sm text-slate-400">Loading your membership card...</p>
                                </div>
                            ) : (
                                <div className="p-8 bg-slate-900/60 rounded-[2.5rem] border border-red-500/20 flex flex-col items-center gap-4 text-center">
                                    <Shield className="w-10 h-10 text-red-500/50" />
                                    <h3 className="text-white font-bold text-lg">Profile Not Found</h3>
                                    <p className="text-sm text-slate-400">Your account isn't linked to a valid member profile. Please contact an admin.</p>
                                </div>
                            )}
                        </div>

                        {/* Divider */}
                        <div className="flex items-center gap-4">
                            <div className="flex-1 h-px bg-white/5" />
                            <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">or</span>
                            <div className="flex-1 h-px bg-white/5" />
                        </div>

                        {/* Self Check-In Button */}
                        <button
                            onClick={handleSelfCheckIn}
                            disabled={checking || !memberCode}
                            className="w-full py-5 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl font-black text-lg flex items-center justify-center gap-3 hover:shadow-lg hover:shadow-indigo-500/30 transition-all active:scale-95 disabled:opacity-50"
                        >
                            {checking ? (
                                <Loader2 className="w-5 h-5 animate-spin" />
                            ) : (
                                <>
                                    <MapPin className="w-5 h-5" />
                                    Check Me In
                                </>
                            )}
                        </button>

                        <div className="flex items-center justify-center gap-2 text-slate-600">
                            <Shield className="w-3 h-3" />
                            <p className="text-[10px] font-bold uppercase tracking-widest">
                                Auto-attendance &amp; demographics tracking
                            </p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
