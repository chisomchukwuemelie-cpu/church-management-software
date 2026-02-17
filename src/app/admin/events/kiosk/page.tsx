"use client";

import { useEffect, useState, useRef } from "react";
import { Html5QrcodeScanner } from "html5-qrcode";
import { checkInMember, getTodaysEvent } from "@/app/actions/events";
import { Loader2, CheckCircle2, XCircle, AlertTriangle, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function CheckInKioskPage() {
    const { data: session, status: authStatus } = useSession();
    const router = useRouter();
    const [event, setEvent] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (authStatus === "unauthenticated") {
            router.push("/login");
        }
    }, [authStatus, router]);

    const role = (session?.user as any)?.role;
    const isAdmin = role === "ADMIN" || role === "SUPER_ADMIN";

    useEffect(() => {
        if (authStatus === "authenticated" && !isAdmin) {
            toast.error("Unauthorized access");
            router.push("/admin");
        }
    }, [authStatus, isAdmin, router]);
    const [lastScanned, setLastScanned] = useState<string | null>(null);
    const [scanResult, setScanResult] = useState<{ status: 'success' | 'error', message: string, name?: string } | null>(null);
    const scannerRef = useRef<Html5QrcodeScanner | null>(null);

    useEffect(() => {
        // Load Today's Event
        getTodaysEvent().then(evt => {
            setEvent(evt);
            setLoading(false);
        });

        return () => {
            if (scannerRef.current) {
                scannerRef.current.clear();
            }
        };
    }, []);

    useEffect(() => {
        if (!loading && event && !scannerRef.current) {
            // Initialize Scanner
            const scanner = new Html5QrcodeScanner(
                "reader",
                { fps: 10, qrbox: { width: 250, height: 250 } },
                /* verbose= */ false
            );

            scanner.render(onScanSuccess, onScanFailure);
            scannerRef.current = scanner;
        }
    }, [loading, event]);

    async function onScanSuccess(decodedText: string) {
        if (decodedText === lastScanned) return; // Debounce
        setLastScanned(decodedText);

        // Pause scanning briefly
        scannerRef.current?.pause(true);

        try {
            const result = await checkInMember(decodedText, event.id);

            if (result.success) {
                setScanResult({
                    status: 'success',
                    message: 'Checked In!',
                    name: result.memberName
                });
                toast.success(`Welcome ${result.memberName}!`);
                // Play beep sound logic here if we had audio
            } else {
                setScanResult({
                    status: 'error',
                    message: result.error || 'Check-in Failed'
                });
                toast.error(result.error);
            }
        } catch (e) {
            setScanResult({ status: 'error', message: "Scan Error" });
        }

        // Resume scanning after 2 seconds
        setTimeout(() => {
            setScanResult(null);
            setLastScanned(null);
            scannerRef.current?.resume();
        }, 2500);
    }

    function onScanFailure(error: any) {
        // console.warn(`Code scan error = ${error}`);
    }

    if (loading) return <div className="h-screen flex items-center justify-center bg-slate-950 text-white"><Loader2 className="w-10 h-10 animate-spin" /></div>;

    if (!event) return (
        <div className="h-screen flex flex-col items-center justify-center bg-slate-950 text-white p-8 text-center">
            <AlertTriangle className="w-16 h-16 text-amber-500 mb-4" />
            <h1 className="text-3xl font-bold mb-2">No Event Found</h1>
            <p className="text-slate-400 max-w-md">
                There is no active "Approved" event for today. Please create one in the Calendar/Events page first.
            </p>
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center p-4">
            <div className="w-full max-w-md flex flex-col items-center flex-1 justify-center space-y-8">

                {/* Header */}
                <div className="text-center space-y-2">
                    <h1 className="text-2xl font-bold text-indigo-400 tracking-widest uppercase">Check-In Kiosk</h1>
                    <h2 className="text-4xl font-black text-white">{event.name}</h2>
                    <p className="text-slate-500 font-mono text-sm">{new Date().toDateString()}</p>
                </div>

                {/* Scanner Area */}
                <div className="w-full bg-slate-900 p-4 rounded-3xl border border-slate-800 shadow-2xl relative overflow-hidden">
                    <div id="reader" className="w-full rounded-2xl overflow-hidden grayscale-0" />

                    {/* Overlay Result */}
                    {scanResult && (
                        <div className={`absolute inset-0 z-50 flex flex-col items-center justify-center text-center p-6 backdrop-blur-md bg-opacity-90 transition-all ${scanResult.status === 'success' ? 'bg-emerald-950/90' : 'bg-rose-950/90'
                            }`}>
                            {scanResult.status === 'success' ? (
                                <>
                                    <div className="w-20 h-20 bg-emerald-500 rounded-full flex items-center justify-center mb-4 shadow-lg shadow-emerald-500/50 animate-bounce">
                                        <CheckCircle2 className="w-10 h-10 text-white" />
                                    </div>
                                    <h3 className="text-3xl font-bold text-white mb-1">Welcome!</h3>
                                    <p className="text-2xl font-medium text-emerald-200">{scanResult.name}</p>
                                </>
                            ) : (
                                <>
                                    <div className="w-20 h-20 bg-rose-500 rounded-full flex items-center justify-center mb-4 shadow-lg shadow-rose-500/50 animate-shake">
                                        <XCircle className="w-10 h-10 text-white" />
                                    </div>
                                    <h3 className="text-3xl font-bold text-white mb-1">Error</h3>
                                    <p className="text-xl text-rose-200">{scanResult.message}</p>
                                </>
                            )}
                        </div>
                    )}
                </div>

                {/* Instructions */}
                <div className="text-center space-y-4">
                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 rounded-full border border-slate-800 text-slate-400 text-sm">
                        <RefreshCw className="w-4 h-4 animate-spin-slow" />
                        Camera is active & scanning...
                    </div>
                    <p className="text-slate-500 text-xs max-w-xs mx-auto">
                        Position your QR code within the frame above. Hold steady for a moment.
                    </p>
                </div>

            </div>
        </div>
    );
}

// Add some CSS to hide the html5-qrcode default branding if possible, though strict CSP might block it.
// We are relying on standard styling.
