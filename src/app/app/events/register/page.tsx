"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, Ticket, Check, Calendar, MapPin, Loader2, Sparkles, User, Mail, Phone } from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getMemberProfile } from "@/app/actions/member-portal";
import { toast } from "sonner";

export default function EventRegistrationPage() {
    const router = useRouter();
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [member, setMember] = useState<any>(null);
    const [fetchingProfile, setFetchingProfile] = useState(true);

    useEffect(() => {
        async function loadProfile() {
            const res = await getMemberProfile();
            if (res.success) {
                setMember(res.data);
            }
            setFetchingProfile(false);
        }
        loadProfile();
    }, []);

    // Determine which event we are registering for 
    const eventDetails = {
        title: "Kingdom Builders Conference",
        date: "October 24 - 26, 2026",
        location: "Main Sanctuary",
        price: "Free Access"
    };

    const handleRegister = (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        // Simulate API call
        setTimeout(() => {
            setLoading(false);
            setStep(3); // Success
            toast.success("Spot Secured!");
        }, 1500);
    };

    if (fetchingProfile) return (
        <div className="min-h-screen bg-[#020617] flex items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
        </div>
    );

    return (
        <div className="min-h-screen bg-[#020617] text-white p-6 pb-32 max-w-2xl mx-auto">
            {/* Header */}
            <div className="flex items-center justify-between mb-10">
                <Link href="/app/events" className="p-4 bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl text-slate-400 hover:text-white transition-all active:scale-95 shadow-xl">
                    <ChevronLeft className="w-6 h-6" />
                </Link>
                <div className="text-right">
                    <h1 className="text-2xl font-black italic uppercase tracking-tighter">Registration <span className="text-indigo-500">.</span></h1>
                    <p className="text-[10px] font-black uppercase tracking-widest text-indigo-400 italic">Secure your spot</p>
                </div>
            </div>

            {/* Content */}
            <div className="w-full">
                {/* Event Summary Card */}
                <div className="bg-gradient-to-br from-slate-900 to-indigo-950/20 border border-white/5 p-8 rounded-[2.5rem] mb-8 relative overflow-hidden group shadow-2xl">
                    <div className="absolute -right-8 -top-8 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl" />
                    <div className="flex items-start justify-between mb-6 relative z-10">
                        <div className="space-y-1">
                            <span className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.3em] mb-2 block italic">Major Convocation</span>
                            <h2 className="text-3xl font-black leading-none tracking-tighter uppercase italic">{eventDetails.title}</h2>
                        </div>
                        <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
                            <Ticket className="w-8 h-8 text-indigo-400" />
                        </div>
                    </div>
                    <div className="flex flex-wrap gap-6 text-xs font-bold text-slate-400 relative z-10">
                        <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-indigo-500" /> {eventDetails.date}
                        </div>
                        <div className="flex items-center gap-2">
                            <MapPin className="w-4 h-4 text-indigo-500" /> {eventDetails.location}
                        </div>
                        <div className="px-3 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full font-black uppercase text-[9px] tracking-widest">
                            {eventDetails.price}
                        </div>
                    </div>
                </div>

                {step === 1 && (
                    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <h3 className="text-xs font-black text-slate-500 uppercase tracking-[0.2em] mb-6 border-b border-white/5 pb-4">Select Tier</h3>
                        <div className="grid gap-4">
                            {[
                                { id: 'GA', title: 'General Admission', desc: 'Standard access to all sessions', label: 'FREE' },
                                { id: 'VW', title: 'Volunteer Force', desc: 'Join the service team', label: 'APPLY' }
                            ].map((tier) => (
                                <button key={tier.id} onClick={() => setStep(2)} className="w-full bg-slate-900/40 backdrop-blur-xl border border-white/5 p-6 rounded-[2rem] flex items-center justify-between group transition-all hover:bg-slate-800/60 hover:border-white/10 active:scale-95 shadow-lg">
                                    <div className="text-left">
                                        <h3 className="font-black text-white text-lg tracking-tight uppercase italic">{tier.title}</h3>
                                        <p className="text-xs text-slate-500 font-medium italic mt-1">{tier.desc}</p>
                                    </div>
                                    <span className="px-4 py-2 bg-indigo-500/10 text-indigo-400 text-[10px] font-black rounded-full border border-indigo-500/20 group-hover:bg-indigo-600 group-hover:text-white group-hover:border-transparent transition-all tracking-widest">
                                        {tier.label}
                                    </span>
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {step === 2 && (
                    <form onSubmit={handleRegister} className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500 relative bg-slate-900/40 backdrop-blur-3xl border border-white/5 rounded-[3rem] p-8 shadow-2xl">
                        <div className="flex items-center gap-2 mb-2">
                            <Sparkles className="w-4 h-4 text-indigo-400" />
                            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-400">Personal Authentication Layer</span>
                        </div>

                        <div className="grid gap-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Full Name</label>
                                <div className="relative group">
                                    <User className="absolute left-4 top-4 h-5 w-5 text-slate-500 group-focus-within:text-indigo-400 transition-colors" />
                                    <input required defaultValue={`${member?.firstName || ""} ${member?.lastName || ""}`} className="w-full bg-slate-900/50 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:border-indigo-500/50 transition-all font-medium" placeholder="Confirm Name" />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Email Coordinates</label>
                                <div className="relative group">
                                    <Mail className="absolute left-4 top-4 h-5 w-5 text-slate-500 group-focus-within:text-indigo-400 transition-colors" />
                                    <input required type="email" defaultValue={member?.email || ""} className="w-full bg-slate-900/50 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:border-indigo-500/50 transition-all font-medium" placeholder="Confirm Email" />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Mobile Contact</label>
                                <div className="relative group">
                                    <Phone className="absolute left-4 top-4 h-5 w-5 text-slate-500 group-focus-within:text-indigo-400 transition-colors" />
                                    <input required type="tel" defaultValue={member?.phoneNumber || ""} className="w-full bg-slate-900/50 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:border-indigo-500/50 transition-all font-medium" placeholder="Mobile Number" />
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-col gap-4 pt-4">
                            <button disabled={loading} className="w-full bg-gradient-to-r from-indigo-600 to-violet-600 py-5 rounded-2xl font-black uppercase tracking-widest text-white shadow-xl shadow-indigo-900/40 active:scale-[0.98] transition-all flex items-center justify-center gap-3">
                                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Access Passport <Ticket className="w-5 h-5" /></>}
                            </button>
                            <button type="button" onClick={() => setStep(1)} className="text-[10px] font-black text-slate-500 uppercase tracking-widest hover:text-white py-2 transition-colors">Abort & Return</button>
                        </div>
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
