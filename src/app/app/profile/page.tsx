"use client";

import { useEffect, useState } from "react";
import { User, Settings, LogOut, ChevronRight, Bell, Shield, Wallet, QrCode, Users, Loader2 } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import Link from "next/link";
import { getMemberProfile } from "@/app/actions/member-portal";
import { format } from "date-fns";
import { signOut } from "next-auth/react";

export default function ProfilePage() {
    const [member, setMember] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        const data = await getMemberProfile();
        setMember(data);
        setLoading(false);
    };

    if (loading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-indigo-500" /></div>;

    if (!member) return (
        <div className="p-8 text-center text-slate-400">
            <h2 className="text-xl font-bold text-white mb-2">Profile Not Found</h2>
            <p>We couldn't link your account to a member profile.</p>
            <button onClick={() => signOut()} className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-lg">Sign Out</button>
        </div>
    );

    const initials = `${member.firstName[0]}${member.lastName[0]}`;

    return (
        <div className="pt-8 px-6 pb-24 space-y-8 w-full max-w-7xl mx-auto">
            {/* Header Card */}
            <div className="flex items-center gap-5">
                <Avatar className="w-24 h-24 border-4 border-slate-800 shadow-xl">
                    <AvatarFallback className="bg-gradient-to-br from-indigo-600 to-violet-600 text-3xl font-bold text-white">{initials}</AvatarFallback>
                </Avatar>
                <div>
                    <h1 className="text-3xl font-bold text-white">{member.firstName} {member.lastName}</h1>
                    <p className="text-slate-400 text-sm font-medium">Member since {format(new Date(member.createdAt), "yyyy")}</p>
                    <div className="flex gap-2 mt-3">
                        <span className="inline-flex px-3 py-1 bg-emerald-500/10 text-emerald-400 text-[10px] font-bold uppercase rounded-full border border-emerald-500/20 tracking-wider">
                            Active
                        </span>
                        {member.household && (
                            <span className="inline-flex px-3 py-1 bg-indigo-500/10 text-indigo-400 text-[10px] font-bold uppercase rounded-full border border-indigo-500/20 tracking-wider">
                                {member.household.name} Family
                            </span>
                        )}
                    </div>
                </div>
            </div>

            {/* Check-in QR Code Card */}
            <div className="bg-gradient-to-br from-indigo-600 to-violet-700 rounded-3xl p-6 shadow-2xl shadow-indigo-900/50 relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />

                <div className="flex flex-col md:flex-row items-center gap-8 relative z-10">
                    <div className="bg-white p-4 rounded-2xl shadow-lg transform group-hover:scale-105 transition-transform duration-300">
                        {/* QR Code using Public API for Demo */}
                        <img
                            src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${member.id}`}
                            alt="Check-in QR Code"
                            className="w-32 h-32 md:w-40 md:h-40 mix-blend-multiply opacity-90"
                        />
                    </div>
                    <div className="text-center md:text-left flex-1 space-y-2">
                        <div className="flex items-center justify-center md:justify-start gap-2 text-indigo-200 text-xs font-bold uppercase tracking-widest">
                            <QrCode className="w-4 h-4" />
                            Fast Pass
                        </div>
                        <h2 className="text-2xl font-bold text-white">Sunday Check-in</h2>
                        <p className="text-indigo-100 text-sm max-w-sm">
                            Scan this code at the kiosk to quickly check in yourself or your family members.
                        </p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <Section title="My Household">
                    {member.household?.members.map((fam: any) => (
                        <div key={fam.id} className="flex items-center justify-between p-4 hover:bg-slate-800/50 transition-colors">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-xs font-bold text-slate-300">
                                    {fam.firstName[0]}
                                </div>
                                <span className="text-sm font-medium text-slate-200">{fam.firstName} {fam.lastName}</span>
                            </div>
                            <span className="text-[10px] bg-slate-800 text-slate-500 px-2 py-1 rounded font-bold uppercase">{fam.role}</span>
                        </div>
                    ))}
                    {!member.household && (
                        <div className="p-4 text-center text-slate-500 text-sm">No household linked.</div>
                    )}
                </Section>

                <Section title="Account">
                    <MenuItem icon={User} label="Personal Information" href="/app/profile/personal-info" />
                    <MenuItem icon={Wallet} label="Giving History" href="/app/give" />
                    <MenuItem icon={Bell} label="Notifications" href="/app/communications" />
                </Section>

                <Section title="App Settings">
                    <MenuItem icon={Settings} label="Preferences" href="/app/profile/settings" />
                    <MenuItem icon={Shield} label="Privacy & Security" href="/app/profile/settings" />
                </Section>

                <Link href="/admin" className="w-full p-4 bg-slate-900/50 rounded-2xl flex items-center gap-3 text-indigo-400 font-bold hover:bg-slate-800 transition-colors border border-indigo-500/20 group">
                    <div className="p-2 bg-indigo-500/10 rounded-lg group-hover:bg-indigo-500/20 transition-colors">
                        <Shield className="w-5 h-5" />
                    </div>
                    Switch to Admin Dashboard
                </Link>

                <button
                    onClick={() => signOut({ callbackUrl: "/login" })}
                    className="w-full p-4 bg-rose-950/20 rounded-2xl flex items-center gap-3 text-rose-400 font-bold hover:bg-rose-950/40 transition-colors border border-rose-500/20 group"
                >
                    <div className="p-2 bg-rose-500/10 rounded-lg group-hover:bg-rose-500/20 transition-colors">
                        <LogOut className="w-5 h-5" />
                    </div>
                    Sign Out
                </button>
            </div>
        </div>
    );
}

function Section({ title, children }: { title: string, children: React.ReactNode }) {
    return (
        <div className="space-y-3">
            <h2 className="text-xs font-bold text-slate-500 uppercase px-2 tracking-wider flex items-center gap-2">
                {title}
            </h2>
            <div className="bg-slate-900 border border-white/5 rounded-3xl overflow-hidden divide-y divide-white/5 shadow-sm">
                {children}
            </div>
        </div>
    );
}

function MenuItem({ icon: Icon, label, href }: { icon: any, label: string, href: string }) {
    return (
        <Link href={href} className="flex items-center justify-between p-4 hover:bg-slate-800/50 transition-colors group">
            <div className="flex items-center gap-3">
                <div className="p-2 bg-slate-800 rounded-xl group-hover:bg-indigo-600 group-hover:text-white text-slate-400 transition-all duration-300">
                    <Icon className="w-4 h-4" />
                </div>
                <span className="text-sm font-medium text-slate-200 group-hover:text-white transition-colors">{label}</span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-white transition-colors" />
        </Link>
    );
}
