"use client";

import { QrCode, ShieldCheck, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import MemberQRCode from "../pwa/MemberQRCode";

interface MembershipCardProps {
    member: {
        id: string;
        firstName: string;
        lastName: string;
        status?: string;
        memberType?: string;
    };
    churchName?: string;
}

export function MembershipCardWidget({ member, churchName = "Lumina Church" }: MembershipCardProps) {
    return (
        <div className="relative group perspective-1000">
            {/* Card Body */}
            <div className="relative w-full aspect-[1.6/1] rounded-[2rem] overflow-hidden shadow-2xl transition-all duration-500 group-hover:shadow-indigo-500/20">
                {/* Background Art */}
                <div className="absolute inset-0 bg-slate-900" />
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/40 via-violet-600/40 to-fuchsia-600/40 opacity-50 group-hover:opacity-70 transition-opacity" />
                <div className="absolute -top-24 -right-24 w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl animate-pulse-slow" />
                <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-fuchsia-500/20 rounded-full blur-3xl animate-pulse-slow delay-700" />

                {/* Glass Layer */}
                <div className="absolute inset-0 backdrop-blur-[2px] border border-white/10 rounded-[2rem]" />

                {/* Content Partition */}
                <div className="absolute inset-0 flex">
                    {/* Left Side: Info */}
                    <div className="flex-1 p-8 flex flex-col justify-between relative z-10">
                        <div>
                            <div className="flex items-center gap-2 mb-6">
                                <div className="p-1.5 bg-white/10 backdrop-blur-md rounded-lg border border-white/10 group-hover:scale-110 transition-transform">
                                    <Zap className="w-5 h-5 text-indigo-400 fill-indigo-400" />
                                </div>
                                <span className="text-white font-black tracking-tighter text-xl italic">{churchName}</span>
                            </div>

                            <div className="space-y-1">
                                <h3 className="text-2xl font-bold text-white tracking-tight leading-none uppercase">
                                    {member.firstName} <br />
                                    <span className="text-indigo-400">{member.lastName}</span>
                                </h3>
                                <p className="text-slate-400 text-[10px] font-bold uppercase tracking-[0.2em]">Member ID: {member.id.split('-')[0].toUpperCase()}</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-4">
                            <div className="px-3 py-1.5 bg-indigo-500/20 backdrop-blur-md border border-indigo-500/20 rounded-xl flex items-center gap-2 group-hover:bg-indigo-500/30 transition-colors">
                                <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
                                <span className="text-[10px] font-black text-white uppercase tracking-wider">{member.status || "Active"}</span>
                            </div>
                            <div className="px-3 py-1.5 bg-white/5 backdrop-blur-md border border-white/5 rounded-xl flex items-center gap-2">
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">{member.memberType || "Standard"}</span>
                            </div>
                        </div>
                    </div>

                    {/* Right Side: QR Code Area */}
                    <div className="w-1/3 p-4 flex items-center justify-center relative z-10">
                        <div className="bg-white p-3 rounded-2xl shadow-xl shadow-black/50 overflow-hidden relative group-hover:scale-105 transition-transform">
                            <MemberQRCode memberId={member.id} size={100} />
                            <div className="absolute inset-0 bg-indigo-500/5 pointer-events-none" />
                        </div>
                    </div>
                </div>

                {/* Decorative Highlights */}
                <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-white/5 to-transparent pointer-events-none" />
                <div className="absolute bottom-0 left-0 w-full h-4 bg-indigo-500/20 blur-xl pointer-events-none" />
            </div>

            {/* Card Reflection/Shadow */}
            <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-[2.1rem] blur-xl opacity-10 group-hover:opacity-30 transition-opacity -z-10" />
        </div>
    );
}
