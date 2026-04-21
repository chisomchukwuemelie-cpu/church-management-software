"use client";

import { QrCode, ShieldCheck, Zap, CreditCard, ChevronRight } from "lucide-react";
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
            {/* Card Body - Obsidian Titanium Texture */}
            <div className="relative w-full aspect-[1.586/1] rounded-2xl sm:rounded-3xl overflow-hidden shadow-[0_20px_40px_-15px_rgba(0,0,0,0.7)] transition-all duration-700 hover:shadow-[0_25px_50px_-12px_rgba(255,255,255,0.1)] hover:-translate-y-1 bg-gradient-to-br from-[#1a1a1a] via-[#111] to-[#050505] border border-white/10 group-hover:border-white/20">

                {/* Brushed Metal Overlay */}
                <div className="absolute inset-0 opacity-[0.03] mix-blend-overlay" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")` }}></div>

                {/* Titanium Sheen / Light Sweep */}
                <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-1000 -translate-x-full group-hover:translate-x-full ease-in-out transform" />

                {/* Content Partition */}
                <div className="absolute inset-0 flex flex-col p-4 sm:p-5 lg:p-6 justify-between relative z-10">

                    {/* Top Row: Church Name & Status Pill */}
                    <div className="flex justify-between items-start">
                        <div className="flex items-center gap-1.5 sm:gap-2">
                            <div className="p-1 sm:p-1.5 bg-gradient-to-tr from-zinc-800 to-zinc-600 rounded-md sm:rounded-lg shadow-inner ring-1 ring-white/10">
                                <ChurchLogoIcon />
                            </div>
                            <span className="text-zinc-300 font-serif tracking-widest text-[10px] sm:text-xs md:text-sm uppercase font-semibold">{churchName}</span>
                        </div>
                        <div className="px-2 py-0.5 sm:px-3 sm:py-1 bg-black/40 backdrop-blur-md border border-white/5 rounded-full flex items-center gap-1 sm:gap-1.5 shadow-inner">
                            <div className="w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)] text-white" />
                            <span className="text-[7px] sm:text-[8px] md:text-[9px] font-bold text-zinc-300 uppercase tracking-[0.2em]">{member.status || "Active"}</span>
                        </div>
                    </div>

                    {/* Middle: EMV Chip & Official Label */}
                    <div className="flex flex-col gap-1 my-2 sm:my-3 lg:my-4">
                        <div className="w-8 h-6 sm:w-10 sm:h-8 rounded-md border border-zinc-600 bg-gradient-to-br from-[#d4af37]/30 via-[#ffd700]/10 to-[#b8860b]/30 flex items-center justify-center relative overflow-hidden opacity-80">
                            {/* Chip Lines */}
                            <div className="absolute inset-x-0 top-1/2 h-px bg-zinc-600/50 -translate-y-1/2" />
                            <div className="absolute inset-y-0 left-1/3 w-px bg-zinc-600/50 -translate-x-1/2" />
                            <div className="absolute inset-y-0 right-1/3 w-px bg-zinc-600/50 translate-x-1/2" />
                        </div>
                    </div>

                    {/* Bottom Row: Details and QR/Barcode */}
                    <div className="flex justify-between items-end gap-2 sm:gap-4 mt-auto">
                        <div className="space-y-0.5 sm:space-y-1 overflow-hidden">
                            <p className="text-zinc-500 text-[6px] sm:text-[8px] font-bold uppercase tracking-[0.3em] truncate">Official Member</p>
                            <h3 className="text-sm sm:text-lg md:text-xl font-medium text-white tracking-widest uppercase font-mono drop-shadow-md truncate max-w-[140px] sm:max-w-xs">
                                {member.firstName} {member.lastName}
                            </h3>
                            <p className="text-zinc-400 text-[8px] sm:text-xs font-mono tracking-[0.4em] opacity-80 pt-0.5 sm:pt-1 truncate">{memberId}</p>
                        </div>

                        {/* QR Code */}
                        <div className="flex flex-col items-center gap-2 flex-shrink-0">
                            <div className="bg-white p-1 sm:p-1.5 rounded-md sm:rounded-lg shadow-lg relative group-hover:scale-105 transition-transform duration-500 saturate-0 hover:saturate-100">
                                <div className="hidden sm:block">
                                    <MemberQRCode memberId={member.id} size={50} />
                                </div>
                                <div className="block sm:hidden flex items-center justify-center p-0.5">
                                    <MemberQRCode memberId={member.id} size={36} />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <p className="text-center text-[9px] sm:text-[10px] text-slate-500 tracking-widest uppercase mt-3 sm:mt-4 font-semibold flex items-center justify-center gap-1 group-hover:text-slate-400 transition-colors">
                Tap to view details <ChevronRight className="w-2 h-2 sm:w-3 sm:h-3" />
            </p>
        </div>
    );
}

const ChurchLogoIcon = () => (
    <svg className="w-4 h-4 text-zinc-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10 9h4"></path>
        <path d="M12 7v5"></path>
        <path d="M14 21v-3a2 2 0 0 0-4 0v3"></path>
        <path d="m18 9 3.52 2.147a1 1 0 0 1 .48.854V19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-6.999a1 1 0 0 1 .48-.854L6 9"></path>
        <path d="M6 21V7a1 1 0 0 1 .376-.782l5-3.999a1 1 0 0 1 1.249.001l5 4A1 1 0 0 1 18 7v14"></path>
    </svg>
)
