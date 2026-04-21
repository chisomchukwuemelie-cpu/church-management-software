"use client";

import { useEffect, useState } from "react";
import { Html5QrcodeScanner } from "html5-qrcode";
import { usherScanMember } from "@/app/actions/qr";
import { Loader2, CheckCircle2, ShieldAlert, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function UsherScanner() {
    const [scanResult, setScanResult] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const scanner = new Html5QrcodeScanner("reader", {
            qrbox: { width: 250, height: 250 },
            fps: 10,
        }, false);

        scanner.render(async (text) => {
            // Pause scanner
            scanner.pause(true);
            setLoading(true);
            setError(null);

            try {
                const res = await usherScanMember(text);
                if (res.success) {
                    setScanResult(res);
                    // Auto-resume after 2.5 seconds
                    setTimeout(() => {
                        setScanResult(null);
                        scanner.resume();
                    }, 2500);
                } else {
                    setError(res.error || "Failed to scan.");
                    setTimeout(() => {
                        setError(null);
                        scanner.resume();
                    }, 3000);
                }
            } catch (err) {
                setError("Scan processing error.");
                setTimeout(() => {
                    setError(null);
                    scanner.resume();
                }, 3000);
            } finally {
                setLoading(false);
            }
        }, (err) => {
            // Ignore normal read errors (happens when no QR is in frame)
        });

        return () => {
            scanner.clear().catch(console.error);
        };
    }, []);

    return (
        <div className="min-h-screen bg-[#020617] text-white flex flex-col p-6 font-sans">
            <div className="max-w-md w-full mx-auto space-y-6 pt-10 relative z-10">
                <div className="flex items-center justify-between mb-8">
                    <Link href="/admin" className="p-2 bg-slate-800 rounded-full hover:bg-slate-700 transition-colors">
                        <ArrowLeft className="w-5 h-5" />
                    </Link>
                    <h1 className="text-xl font-black uppercase tracking-widest text-slate-200">Usher Scanner</h1>
                    <div className="w-9 h-9" /> {/* Spacer */}
                </div>

                <div className="text-center mb-6">
                    <h2 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-royal-blue to-wine-red uppercase italic tracking-tighter">Fast Track</h2>
                    <p className="text-slate-400 font-medium text-sm mt-2">Point camera at Member's Personal QR Code</p>
                </div>

                {/* Scanner Container */}
                <div className="bg-slate-900/50 backdrop-blur-xl border border-white/5 rounded-3xl p-4 shadow-2xl overflow-hidden relative">
                    <div id="reader" className="w-full text-black rounded-2xl overflow-hidden [&_video]:rounded-xl [&_#reader__dashboard_section_csr]:mt-4 [&_button]:bg-primary [&_button]:text-white [&_button]:px-4 [&_button]:py-2 [&_button]:rounded-lg [&_button]:font-bold" />
                    
                    {/* Overlay for Feedback */}
                    {(loading || scanResult || error) && (
                        <div className="absolute inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center animate-in fade-in duration-200">
                            {loading && (
                                <div className="flex flex-col items-center gap-4">
                                    <Loader2 className="w-12 h-12 text-primary animate-spin" />
                                    <p className="text-lg font-bold text-slate-200 uppercase tracking-widest">Processing...</p>
                                </div>
                            )}

                            {scanResult && !loading && (
                                <div className="flex flex-col items-center gap-4 animate-in zoom-in-50 duration-300">
                                    <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center mb-2">
                                        <CheckCircle2 className="w-12 h-12 text-emerald-500" />
                                    </div>
                                    <h3 className="text-3xl font-black text-emerald-400 uppercase tracking-tighter">{scanResult.alreadyCheckedIn ? "Already In" : "Checked In!"}</h3>
                                    <p className="text-xl font-bold text-white">{scanResult.memberName}</p>
                                    <p className="text-sm text-slate-400">{scanResult.eventName}</p>
                                </div>
                            )}

                            {error && !loading && (
                                <div className="flex flex-col items-center gap-4 animate-in zoom-in-50 duration-300">
                                    <div className="w-20 h-20 bg-rose-500/20 rounded-full flex items-center justify-center mb-2">
                                        <ShieldAlert className="w-12 h-12 text-rose-500" />
                                    </div>
                                    <h3 className="text-2xl font-black text-rose-400 uppercase tracking-tighter">Issue Detected</h3>
                                    <p className="text-slate-300 font-medium">{error}</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
