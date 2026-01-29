"use client";

import { useState, useTransition } from "react";
import { Search, Loader2, CheckCircle, UserPlus, ShieldCheck } from "lucide-react";
import { searchChildren, checkInChild } from "@/app/actions/next-gen";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface CheckInKioskProps {
    eventId: string;
    onCheckIn: () => void;
}

export default function CheckInKiosk({ eventId, onCheckIn }: CheckInKioskProps) {
    const [query, setQuery] = useState("");
    const [results, setResults] = useState<any[]>([]);
    const [isSearching, startSearch] = useTransition();
    const [isCheckingIn, startCheckIn] = useTransition();
    const [checkedInChild, setCheckedInChild] = useState<any>(null);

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

    function onCheckInClick(child: any) {
        startCheckIn(async () => {
            const res = await checkInChild(child.id, eventId);
            if (res.success) {
                toast.success(`Checked in ${child.firstName}`);
                setCheckedInChild(child);
                onCheckIn(); // Refresh roster
                // Reset after 3 seconds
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
                        {checkedInChild.firstName[0]}{checkedInChild.lastName[0]}-{Math.floor(100 + Math.random() * 900)}
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden">
            <div className="p-6 bg-slate-900 text-white">
                <h2 className="text-xl font-bold flex items-center gap-2">
                    <Search className="w-5 h-5 text-indigo-400" />
                    Find Function
                </h2>
                <p className="text-slate-400 text-sm mt-1">Search by child's name or code.</p>
            </div>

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
        </div>
    );
}
