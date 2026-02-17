"use client";

import { useState, useTransition, useEffect, useRef } from "react";
import { Search, Loader2, CheckCircle, UserPlus, ShieldCheck, QrCode, Camera } from "lucide-react";
import { searchChildren, checkInChild } from "@/app/actions/next-gen";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Html5QrcodeScanner } from "html5-qrcode";

interface CheckInKioskProps {
    eventId: string;
    onCheckIn: () => void;
}

export default function CheckInKiosk({ eventId, onCheckIn }: CheckInKioskProps) {
    const [mode, setMode] = useState<"SEARCH" | "SCAN">("SEARCH");
    const [query, setQuery] = useState("");
    const [results, setResults] = useState<any[]>([]);
    const [isSearching, startSearch] = useTransition();
    const [isCheckingIn, startCheckIn] = useTransition();
    const [checkedInChild, setCheckedInChild] = useState<any>(null);

    // Scanner Ref
    const scannerRef = useRef<Html5QrcodeScanner | null>(null);

    useEffect(() => {
        if (mode === "SCAN") {
            // Initialize Scanner
            const scanner = new Html5QrcodeScanner(
                "reader",
                { fps: 10, qrbox: { width: 250, height: 250 } },
                /* verbose= */ false
            );

            scanner.render(onScanSuccess, onScanFailure);
            scannerRef.current = scanner;

            return () => {
                scanner.clear().catch(error => console.error("Failed to clear scanner", error));
            };
        }
    }, [mode]);

    async function onScanSuccess(decodedText: string, decodedResult: any) {
        // Handle Scan: Expecting just the Member ID or a JSON specific format
        // For simplicity, let's assume QR contains just the MemberID
        console.log(`Scan result: ${decodedText}`, decodedResult);

        // Prevent multiple scans of same code quickly
        if (isCheckingIn) return;

        handleCheckIn(decodedText);

        // Pause/Clear scanner if needed, or just let it run
        // scannerRef.current?.pause(); 
    }

    function onScanFailure(error: any) {
        // handle scan failure, usually better to ignore and keep scanning.
        // console.warn(`Code scan error = ${error}`);
    }

    function handleSearch(term: string) {
        setQuery(term);
        if (term.length < 2) {
            setResults([]);
            return;
        }
        startSearch(async () => {
            const data = await searchChildren(term);
            setResults(data);
        });
    }

    function handleCheckIn(childId: string) {
        startCheckIn(async () => {
            const res = await checkInChild(childId, eventId);
            if (res.success) {
                // Fetch member details for success screen (optional, but nice)
                // For now, prompt generic success
                toast.success("Check-in Successful!");
                setCheckedInChild({ firstName: "Member", lastName: "", id: childId }); // Mock for now or fetch
                onCheckIn(); // Refresh roster

                // Reset after 3 seconds
                setTimeout(() => {
                    setCheckedInChild(null);
                    setQuery("");
                    setResults([]);
                    // if (mode === "SCAN") scannerRef.current?.resume();
                }, 3000);
            } else {
                toast.error(res.error || "Failed to check in");
            }
        });
    }

    function onCheckInClick(child: any) {
        startCheckIn(async () => {
            const res = await checkInChild(child.id, eventId);
            if (res.success) {
                toast.success(`Checked in ${child.firstName}`);
                setCheckedInChild(child);
                onCheckIn();
                setTimeout(() => {
                    setCheckedInChild(null);
                    setQuery("");
                    setResults([]);
                }, 3000);
            } else {
                toast.error(res.error || "Failed to check in");
            }
        });
    }

    if (checkedInChild) {
        return (
            <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-8 text-center animate-in zoom-in-95 duration-300">
                <div className="mx-auto w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mb-4">
                    <ShieldCheck className="w-10 h-10 text-emerald-600" />
                </div>
                <h2 className="text-2xl font-bold text-emerald-900 mb-2">Check-in Successful!</h2>
                <p className="text-emerald-700 text-lg">{checkedInChild.firstName} is now checked in.</p>
                <div className="mt-6 p-4 bg-white rounded-xl border border-emerald-100 inline-block shadow-sm">
                    <p className="text-xs uppercase tracking-wider text-slate-500 font-bold">Security Code</p>
                    <p className="text-3xl font-mono font-bold text-slate-900 mt-1">
                        {checkedInChild?.firstName?.[0] || "A"}{checkedInChild?.lastName?.[0] || "B"}-{Math.floor(100 + Math.random() * 900)}
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden">
            {/* Tabs */}
            <div className="flex border-b border-slate-200">
                <button
                    onClick={() => setMode("SEARCH")}
                    className={cn(
                        "flex-1 p-4 font-bold text-sm flex items-center justify-center gap-2 transition-colors",
                        mode === "SEARCH" ? "bg-slate-900 text-white" : "text-slate-500 hover:bg-slate-50"
                    )}
                >
                    <Search className="w-4 h-4" /> Name Search
                </button>
                <button
                    onClick={() => setMode("SCAN")}
                    className={cn(
                        "flex-1 p-4 font-bold text-sm flex items-center justify-center gap-2 transition-colors",
                        mode === "SCAN" ? "bg-slate-900 text-white" : "text-slate-500 hover:bg-slate-50"
                    )}
                >
                    <QrCode className="w-4 h-4" /> Scan QR Code
                </button>
            </div>

            {mode === "SCAN" ? (
                <div className="p-6 text-center">
                    <div className="mb-4">
                        <h3 className="font-bold text-slate-900">Scan Member QR</h3>
                        <p className="text-sm text-slate-500">Present the QR code from the Member App</p>
                    </div>
                    <div id="reader" className="w-full max-w-sm mx-auto overflow-hidden rounded-xl border-2 border-slate-200 bg-black"></div>
                </div>
            ) : (
                <div className="p-6">
                    <div className="relative">
                        <input
                            autoFocus
                            value={query}
                            onChange={e => handleSearch(e.target.value)}
                            placeholder="Start typing name..."
                            className="w-full text-lg px-4 py-4 pl-12 bg-slate-50 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 transition-colors"
                        />
                        <div className="absolute left-4 top-1/2 -translate-y-1/2">
                            {isSearching ? <Loader2 className="w-6 h-6 animate-spin text-slate-400" /> : <Search className="w-6 h-6 text-slate-400" />}
                        </div>
                    </div>

                    <div className="mt-4 space-y-2 min-h-[300px]">
                        {query.length > 0 && results.length === 0 && !isSearching && (
                            <div className="text-center py-12 text-slate-400">
                                <p>No results found for "{query}"</p>
                            </div>
                        )}

                        {results.map(child => (
                            <button
                                key={child.id}
                                disabled={isCheckingIn}
                                onClick={() => onCheckInClick(child)}
                                className="w-full flex items-center justify-between p-4 rounded-xl border border-slate-100 hover:border-indigo-500 hover:bg-indigo-50 transition-all group text-left"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-sm">
                                        {child.firstName[0]}{child.lastName[0]}
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-slate-900 group-hover:text-indigo-700">{child.firstName} {child.lastName}</h4>
                                        <p className="text-xs text-slate-500">
                                            {child.household ? `Household: ${child.household.name}` : "No Household"}
                                        </p>
                                    </div>
                                </div>
                                <div className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-600 group-hover:bg-indigo-600 group-hover:text-white group-hover:border-indigo-600 transition-colors">
                                    Check In
                                </div>
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
