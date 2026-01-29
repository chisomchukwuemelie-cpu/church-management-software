"use client";

import { User, Settings, LogOut, ChevronRight, Bell, Shield, Wallet } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import Link from "next/link";

export default function ProfilePage() {
    return (
        <div className="pt-8 px-4 pb-4 space-y-8">
            <div className="flex items-center gap-4">
                <Avatar className="w-20 h-20 border-2 border-indigo-500">
                    <AvatarFallback className="bg-slate-800 text-2xl font-bold text-white">JD</AvatarFallback>
                </Avatar>
                <div>
                    <h1 className="text-2xl font-bold text-white">John Doe</h1>
                    <p className="text-slate-400 text-sm">Member since 2024</p>
                    <span className="inline-block px-2 py-0.5 mt-2 bg-indigo-500/10 text-indigo-400 text-[10px] font-bold uppercase rounded-full border border-indigo-500/20">
                        Choir Dept
                    </span>
                </div>
            </div>

            <div className="space-y-4">
                <Section title="Account">
                    <MenuItem icon={User} label="Personal Information" href="/app/profile/personal-info" />
                    <MenuItem icon={Wallet} label="Giving" href="/app/give" />
                    <MenuItem icon={Bell} label="Inbox" href="/app/communications" />
                </Section>

                <Section title="App Settings">
                    <MenuItem icon={Settings} label="Preferences" href="/app/profile/settings" />
                    <MenuItem icon={Shield} label="Privacy & Security" href="/app/profile/settings" />
                </Section>

                <Link href="/admin" className="w-full p-4 bg-slate-900 rounded-2xl flex items-center gap-3 text-indigo-400 font-bold hover:bg-slate-800 transition-colors border border-indigo-500/20">
                    <Shield className="w-5 h-5" />
                    Switch to Admin Dashboard
                </Link>

                <button className="w-full p-4 bg-slate-900 rounded-2xl flex items-center gap-3 text-red-400 font-bold hover:bg-slate-800 transition-colors">
                    <LogOut className="w-5 h-5" />
                    Sign Out
                </button>
            </div>
        </div>
    );
}

function Section({ title, children }: { title: string, children: React.ReactNode }) {
    return (
        <div className="space-y-2">
            <h2 className="text-xs font-bold text-slate-500 uppercase px-2">{title}</h2>
            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden divide-y divide-slate-800">
                {children}
            </div>
        </div>
    );
}

function MenuItem({ icon: Icon, label, href }: { icon: any, label: string, href: string }) {
    return (
        <Link href={href} className="flex items-center justify-between p-4 hover:bg-slate-800 transition-colors group">
            <div className="flex items-center gap-3">
                <div className="p-2 bg-slate-800 rounded-lg group-hover:bg-slate-700 text-slate-400 group-hover:text-white transition-colors">
                    <Icon className="w-4 h-4" />
                </div>
                <span className="text-sm font-medium text-slate-200 group-hover:text-white">{label}</span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-600" />
        </Link>
    );
}
