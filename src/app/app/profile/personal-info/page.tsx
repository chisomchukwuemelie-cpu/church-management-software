"use client";

import { useEffect, useState } from "react";
import { User, Mail, Phone, MapPin, ArrowLeft, Save, Loader2 } from "lucide-react";
import Link from "next/link";
import { getMemberProfile } from "@/app/actions/member-portal";
import { toast } from "sonner";

export default function PersonalInfoPage() {
    const [member, setMember] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadData = async () => {
            const res = await getMemberProfile();
            if (res.success) {
                setMember(res.data);
            }
            setLoading(false);
        };
        loadData();
    }, []);

    if (loading) return (
        <div className="min-h-screen bg-[#020617] flex items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
        </div>
    );

    if (!member) return (
        <div className="min-h-screen bg-[#020617] p-8 text-center">
            <p className="text-slate-400">Profile not found.</p>
        </div>
    );

    return (
        <div className="max-w-md mx-auto min-h-screen bg-[#020617] text-slate-200 p-6 pb-32">
            <Link href="/app/profile" className="flex items-center gap-2 text-indigo-400 mb-8 w-fit">
                <ArrowLeft className="h-4 w-4" />
                <span className="text-sm font-bold uppercase tracking-widest">Back to Profile</span>
            </Link>

            <div className="space-y-6">
                <div>
                    <h1 className="text-4xl font-black text-white italic uppercase tracking-tighter">Personal Info <span className="text-indigo-500">.</span></h1>
                    <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mt-2">Manage your identity</p>
                </div>

                <div className="space-y-6 pt-4">
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Full Name</label>
                        <div className="relative group">
                            <User className="absolute left-4 top-4 h-5 w-5 text-slate-500 group-focus-within:text-indigo-400 transition-colors" />
                            <input
                                type="text"
                                defaultValue={`${member.firstName} ${member.lastName}`}
                                className="w-full bg-slate-900/50 backdrop-blur-xl border border-white/5 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:border-indigo-500/50 transition-all font-medium"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Email Address</label>
                        <div className="relative group">
                            <Mail className="absolute left-4 top-4 h-5 w-5 text-slate-500 group-focus-within:text-indigo-400 transition-colors" />
                            <input
                                type="email"
                                defaultValue={member.email}
                                className="w-full bg-slate-900/50 backdrop-blur-xl border border-white/5 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:border-indigo-500/50 transition-all font-medium"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Phone Number</label>
                        <div className="relative group">
                            <Phone className="absolute left-4 top-4 h-5 w-5 text-slate-500 group-focus-within:text-indigo-400 transition-colors" />
                            <input
                                type="tel"
                                defaultValue={member.phoneNumber || ""}
                                placeholder="Not provided"
                                className="w-full bg-slate-900/50 backdrop-blur-xl border border-white/5 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:border-indigo-500/50 transition-all font-medium"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Address</label>
                        <div className="relative group">
                            <MapPin className="absolute left-4 top-4 h-5 w-5 text-slate-500 group-focus-within:text-indigo-400 transition-colors" />
                            <textarea
                                defaultValue={member.address || ""}
                                placeholder="Update your physical address"
                                className="w-full bg-slate-900/50 backdrop-blur-xl border border-white/5 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:border-indigo-500/50 transition-all font-medium min-h-[120px]"
                            />
                        </div>
                    </div>

                    <button
                        onClick={() => toast.success("Changes Saved (Simulated)")}
                        className="w-full flex items-center justify-center gap-3 py-5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-50 hover:to-white hover:text-indigo-600 text-white font-black uppercase tracking-widest rounded-2xl transition-all mt-8 shadow-xl shadow-indigo-900/20 active:scale-95"
                    >
                        <Save className="h-5 w-5" />
                        <span>Save Securely</span>
                    </button>
                </div>
            </div>
        </div>
    );
}
