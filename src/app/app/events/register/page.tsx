"use client";

import { useState } from "react";
import { ChevronLeft, Ticket, Check, Calendar, MapPin, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function EventRegistrationPage() {
    const router = useRouter();
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);

    // Determine which event we are registering for (Mocking "Kingdom Builders" for now as default)
    const eventDetails = {
        title: "Kingdom Builders Conference",
        date: "Oct 24 - 26, 2024",
        location: "Main Sanctuary",
        price: "Free"
    };

    const handleRegister = (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        // Simulate API call
        setTimeout(() => {
            setLoading(false);
            setStep(3); // Success
        }, 1500);
    };

    return (
        <div className="min-h-screen bg-[#020617] text-white p-6 pb-32">
            {/* Header */}
            <div className="flex items-center gap-4 mb-8">
                <Link href="/app/events" className="p-2 bg-slate-900 rounded-full text-slate-400 hover:text-white transition-colors">
                    <ChevronLeft className="w-6 h-6" />
                </Link>
                <h1 className="text-xl font-bold">Registration</h1>
            </div>

            {/* Content */}
            <div className="max-w-md mx-auto">
                {/* Event Summary Card */}
                <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-3xl mb-8">
                    <div className="flex items-start justify-between mb-4">
                        <div>
                            <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1 block">Selected Event</span>
                            <h2 className="text-2xl font-bold leading-tight">{eventDetails.title}</h2>
                        </div>
                        <div className="p-3 bg-indigo-500/10 rounded-xl">
                            <Ticket className="w-6 h-6 text-indigo-400" />
                        </div>
                    </div>
                    <div className="space-y-2 text-sm text-slate-400">
                        <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4" /> {eventDetails.date}
                        </div>
                        <div className="flex items-center gap-2">
                            <MapPin className="w-4 h-4" /> {eventDetails.location}
                        </div>
                    </div>
                </div>

                {step === 1 && (
                    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="space-y-4">
                            <button onClick={() => setStep(2)} className="w-full bg-slate-800 hover:bg-slate-700 border border-slate-700 p-4 rounded-2xl flex items-center justify-between group transition-all">
                                <div className="text-left">
                                    <h3 className="font-bold text-white">General Admission</h3>
                                    <p className="text-sm text-slate-500">Standard access to all sessions</p>
                                </div>
                                <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 text-xs font-bold rounded-full group-hover:bg-emerald-500 group-hover:text-white transition-colors">
                                    FREE
                                </span>
                            </button>
                            <button onClick={() => setStep(2)} className="w-full bg-slate-800 hover:bg-slate-700 border border-slate-700 p-4 rounded-2xl flex items-center justify-between group transition-all">
                                <div className="text-left">
                                    <h3 className="font-bold text-white">Volunteer</h3>
                                    <p className="text-sm text-slate-500">Join the workforce team</p>
                                </div>
                                <span className="px-3 py-1 bg-indigo-500/10 text-indigo-400 text-xs font-bold rounded-full group-hover:bg-indigo-500 group-hover:text-white transition-colors">
                                    APPLY
                                </span>
                            </button>
                        </div>
                    </div>
                )}

                {step === 2 && (
                    <form onSubmit={handleRegister} className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Full Name</label>
                                <input required className="w-full bg-slate-900 border border-slate-800 rounded-xl p-4 text-white focus:outline-none focus:border-indigo-500 transition-colors" placeholder="John Doe" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Email Address</label>
                                <input required type="email" className="w-full bg-slate-900 border border-slate-800 rounded-xl p-4 text-white focus:outline-none focus:border-indigo-500 transition-colors" placeholder="john@example.com" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Phone Number</label>
                                <input required type="tel" className="w-full bg-slate-900 border border-slate-800 rounded-xl p-4 text-white focus:outline-none focus:border-indigo-500 transition-colors" placeholder="+1 (555) 000-0000" />
                            </div>
                        </div>

                        <button disabled={loading} className="w-full bg-gradient-to-r from-indigo-600 to-violet-600 p-4 rounded-xl font-bold text-white shadow-lg shadow-indigo-900/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2">
                            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Confirm Registration"}
                        </button>
                        <button type="button" onClick={() => setStep(1)} className="w-full text-sm text-slate-500 hover:text-white py-2">Go Back</button>
                    </form>
                )}

                {step === 3 && (
                    <div className="text-center py-12 animate-in zoom-in-95 duration-500">
                        <div className="w-20 h-20 bg-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-emerald-500/30">
                            <Check className="w-10 h-10 text-white" />
                        </div>
                        <h2 className="text-2xl font-bold text-white mb-2">You're All Set!</h2>
                        <p className="text-slate-400 mb-8 max-w-[200px] mx-auto">Your ticket has been sent to your email.</p>

                        <Link href="/app" className="block w-full bg-slate-800 border border-slate-700 p-4 rounded-xl font-bold text-white hover:bg-slate-700 transition-colors">
                            Return Home
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
}
