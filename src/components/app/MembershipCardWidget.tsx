"use client";

import { QrCode, ShieldCheck, Zap, CreditCard } from "lucide-react";
import { cn } from "@/lib/utils";
import MemberQRCode from "../pwa/MemberQRCode";
import MemberBarcode from "../pwa/MemberBarcode";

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

export function MembershipCardWidget({ member, churchName = "Rhema Suite" }: MembershipCardProps) {
    const memberId = member.id.split('-')[0].toUpperCase();

    return (
        <div className="relative group perspective-1000">
            {/* Card Body */}
            <div className="relative w-full aspect-[1.6/1] rounded-[2.5rem] overflow-hidden shadow-2xl transition-all duration-700 group-hover:shadow-indigo-500/40 group-hover:-translate-y-1">
                {/* Background Art */}
                <div className="absolute inset-0 bg-[#0f172a]" />
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/30 via-violet-600/20 to-fuchsia-600/30 opacity-60 group-hover:opacity-80 transition-opacity" />

                {/* Animated Blurs */}
                <div className="absolute -top-32 -right-32 w-80 h-80 bg-indigo-500/10 rounded-full blur-[80px] animate-pulse-slow" />
                <div className="absolute -bottom-32 -left-32 w-80 h-80 bg-fuchsia-500/10 rounded-full blur-[80px] animate-pulse-slow delay-1000" />

                {/* Glass Layer */}
                <div className="absolute inset-x-0 inset-y-0 backdrop-blur-[1px] border border-white/10 rounded-[2.5rem]" />

                {/* Content Partition */}
                <div className="absolute inset-0 flex flex-col p-6 md:p-8 justify-between relative z-10">
                    {/* Top Row: Logo & Status */}
                    <div className="flex justify-between items-start">
                        <div className="flex items-center gap-2.5">
                            <div className="p-2 bg-indigo-600 rounded-xl shadow-lg shadow-indigo-500/20 group-hover:scale-110 transition-transform duration-500">
                                <Zap className="w-5 h-5 text-white fill-white" />
                            </div>
                            <span className="text-white font-black tracking-tighter text-2xl italic leading-none">{churchName}</span>
                        </div>
                        <div className="flex flex-col items-end gap-1.5">
                            <div className="px-3 py-1 bg-white/10 backdrop-blur-md border border-white/10 rounded-full flex items-center gap-1.5">
                                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                <span className="text-[10px] font-black text-white uppercase tracking-widest">{member.status || "Active"}</span>
                            </div>
                        </div>
                    </div>

                    {/* Middle Row: Name & Main IDs */}
                    <div className="flex justify-between items-end gap-4 mt-auto">
                        <div className="space-y-4">
                            <div className="space-y-1">
                                <p className="text-indigo-300 text-[10px] font-black uppercase tracking-[0.3em] mb-1">Official Member</p>
                                <h3 className="text-3xl md:text-4xl font-black text-white tracking-tighter leading-none">
                                    {member.firstName} <br />
                                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-fuchsia-400">{member.lastName}</span>
                                </h3>
                            </div>

                            {/* 1D Barcode - Premium addition */}
                            <div className="opacity-80 group-hover:opacity-100 transition-opacity">
                                <MemberBarcode memberId={member.id} width={1.2} height={30} />
                                <p className="text-white/40 text-[9px] font-mono mt-1 tracking-[0.4em] uppercase">{memberId}</p>
                            </div>
                        </div>

                        {/* QR Code with Label */}
                        <div className="flex flex-col items-center gap-3">
                            <div className="bg-white p-2.5 rounded-2xl shadow-2xl shadow-black/50 overflow-hidden relative group-hover:scale-110 transition-transform duration-500 group-hover:rotate-3">
                                <MemberQRCode memberId={member.id} size={90} />
                                <div className="absolute inset-0 bg-indigo-500/5 pointer-events-none" />
                            </div>
                            <div className="px-2 py-0.5 bg-indigo-500/20 rounded-md border border-indigo-500/30">
                                <span className="text-[8px] font-black text-indigo-200 uppercase tracking-widest leading-none">Scan Access</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Decorative Highlights */}
                <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-white/10 to-transparent pointer-events-none" />
                <div className="absolute inset-0 ring-1 ring-inset ring-white/10 rounded-[2.5rem] pointer-events-none" />
            </div>

            {/* Reflection/Glow */}
            <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-[2.6rem] blur-2xl opacity-0 group-hover:opacity-20 transition-opacity duration-1000 -z-10" />
        </div>
    );
}
