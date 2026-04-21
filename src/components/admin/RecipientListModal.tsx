"use client";

import { useState, useEffect } from "react";
import { Search, X, User, Phone, Mail } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { getCommunicationRecipients } from "@/app/actions/communications";

interface RecipientListModalProps {
    isOpen: boolean;
    onClose: () => void;
    recipients: string;
    channel: string;
    manualNumbers?: string;
}

export function RecipientListModal({ isOpen, onClose, recipients, channel, manualNumbers }: RecipientListModalProps) {
    const [list, setList] = useState<any[]>([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (isOpen) {
            fetchList();
        }
    }, [isOpen, recipients, channel]);

    const fetchList = async () => {
        setLoading(true);
        const data = await getCommunicationRecipients();
        setList(data.members);
        setLoading(false);
    };

    const filtered = list.filter(m =>
        m.firstName?.toLowerCase().includes(search.toLowerCase()) ||
        m.lastName?.toLowerCase().includes(search.toLowerCase()) ||
        m.phone?.includes(search) ||
        m.email?.toLowerCase().includes(search.toLowerCase())
    );

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="bg-[#020617] border border-white/10 w-full max-w-2xl max-h-[80vh] rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col">
                {/* Header */}
                <div className="p-6 border-b border-white/5 flex items-center justify-between bg-white/5">
                    <div>
                        <h2 className="text-xl font-black text-white tracking-tight">Full Recipient List</h2>
                        <p className="text-slate-500 text-xs font-medium uppercase tracking-widest">{list.length} Targeted Records</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                        <X className="w-5 h-5 text-slate-400" />
                    </button>
                </div>

                {/* Search */}
                <div className="p-4 bg-slate-900/40">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                        <Input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Filter by name, phone or email..."
                            className="pl-10 bg-slate-800/10 border-white/5 rounded-2xl h-12 text-sm"
                        />
                    </div>
                </div>

                {/* List */}
                <div className="flex-1 overflow-y-auto p-4 space-y-2 scrollbar-hide">
                    {loading ? (
                        [1, 2, 3, 4].map(i => <div key={i} className="h-16 bg-white/5 rounded-2xl animate-pulse" />)
                    ) : filtered.length === 0 ? (
                        <div className="py-20 text-center opacity-30">
                            <User className="w-12 h-12 mx-auto mb-4" />
                            <p className="font-bold italic">No matching recipients found.</p>
                        </div>
                    ) : (
                        filtered.map(member => (
                            <div key={member.id} className="bg-white/5 hover:bg-white/10 p-3 rounded-2xl flex items-center gap-4 transition-all">
                                <Avatar className="w-10 h-10 border border-white/10">
                                    <AvatarImage src={member.avatar} />
                                    <AvatarFallback className="bg-primary text-primary-foreground font-black text-xs">{member.firstName[0]}{member.lastName[0]}</AvatarFallback>
                                </Avatar>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-bold text-slate-100 truncate">{member.firstName} {member.lastName}</p>
                                    <div className="flex gap-4 mt-0.5">
                                        {member.phone && (
                                            <span className="text-[10px] text-slate-500 flex items-center gap-1">
                                                <Phone className="w-2.5 h-2.5" />
                                                {member.phone}
                                            </span>
                                        )}
                                        {member.email && (
                                            <span className="text-[10px] text-slate-500 flex items-center gap-1">
                                                <Mail className="w-2.5 h-2.5" />
                                                {member.email}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Footer */}
                <div className="p-6 border-t border-white/5 bg-slate-900/20 text-center">
                    <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Only members with {channel} data are shown</p>
                </div>
            </div>
        </div>
    );
}
