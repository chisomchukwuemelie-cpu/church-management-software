"use client";

import { useState, useEffect } from "react";
import { getLeaderAssignedGroups, getGroupRoster } from "@/app/actions/leader";
import { HubErrorBoundary } from "@/components/hub/HubErrorBoundary";
import { Shield, Users, ArrowRight, Loader2 } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function LeaderPortalPage() {
    const [loading, setLoading] = useState(true);
    const [groups, setGroups] = useState<any[]>([]);
    const [selectedGroup, setSelectedGroup] = useState<any>(null);
    const [roster, setRoster] = useState<any[]>([]);
    const [loadingRoster, setLoadingRoster] = useState(false);

    useEffect(() => {
        loadGroups();
    }, []);

    const loadGroups = async () => {
        const res = await getLeaderAssignedGroups();
        if (res.success) setGroups(res.groups || []);
        setLoading(false);
    };

    const handleSelectGroup = async (group: any) => {
        setSelectedGroup(group);
        setLoadingRoster(true);
        const res = await getGroupRoster(group.id, group.type);
        if (res.success) setRoster(res.roster || []);
        setLoadingRoster(false);
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[50vh]">
                <Loader2 className="w-8 h-8 text-primary animate-spin" />
            </div>
        );
    }

    if (groups.length === 0) {
        return (
            <div className="p-6 text-center space-y-4 pt-20">
                <Shield className="w-16 h-16 text-slate-700 mx-auto" />
                <h2 className="text-xl font-bold text-white">Not Authorized</h2>
                <p className="text-slate-400">You are not currently assigned as a leader for any groups.</p>
            </div>
        );
    }

    if (selectedGroup) {
        return (
            <HubErrorBoundary>
                <div className="pb-32 animate-in fade-in">
                    <div className="pt-12 px-6 pb-6 bg-gradient-to-b from-indigo-950/30 to-transparent">
                        <button onClick={() => setSelectedGroup(null)} className="text-primary text-sm font-bold mb-4 flex items-center gap-2">
                            &larr; Back to Groups
                        </button>
                        <h1 className="text-3xl font-black text-white tracking-tighter mb-2">{selectedGroup.name}</h1>
                        <p className="text-slate-400 text-sm font-medium uppercase tracking-widest">{selectedGroup.type.replace('_', ' ')} • Roster</p>
                    </div>

                    <div className="px-6 space-y-3 pt-4">
                        {loadingRoster ? (
                            <div className="flex justify-center py-10"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
                        ) : roster.length === 0 ? (
                            <p className="text-slate-500 text-center py-10 mt-4">No members found in this group.</p>
                        ) : (
                            roster.map(member => (
                                <div key={member.id} className="bg-white/5 border border-white/10 rounded-2xl p-4 flex items-center gap-4">
                                    <Avatar className="w-12 h-12">
                                        <AvatarImage src={member.avatar || ""} />
                                        <AvatarFallback className="bg-primary text-primary-foreground font-bold">{member.firstName[0]}{member.lastName[0]}</AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <h3 className="font-bold text-white">{member.firstName} {member.lastName}</h3>
                                        <p className="text-xs text-slate-400 font-medium">{member.groupRole}</p>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </HubErrorBoundary>
        );
    }

    return (
        <HubErrorBoundary>
            <div className="pb-32 animate-in fade-in">
                <div className="pt-12 px-6 pb-6 bg-gradient-to-b from-indigo-950/30 to-transparent">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-primary/20 rounded-xl text-primary-foreground">
                            <Shield className="w-6 h-6 text-primary" />
                        </div>
                        <h1 className="text-3xl font-black text-white tracking-tighter">Leader Portal</h1>
                    </div>
                    <p className="text-slate-400 text-sm font-medium">Manage your assigned groups securely.</p>
                </div>

                <div className="px-6 space-y-4 pt-4">
                    <h2 className="text-sm border-b border-white/10 pb-2 mb-4 font-black uppercase tracking-widest text-slate-500">My Groups</h2>
                    {groups.map((group) => (
                        <button
                            key={group.id}
                            onClick={() => handleSelectGroup(group)}
                            className="w-full text-left bg-gradient-to-r from-slate-900 to-slate-900/50 border border-white/10 rounded-[2rem] p-5 flex items-center justify-between group-hover:border-indigo-500/50 transition-all hover:scale-[1.02]"
                        >
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary-foreground">
                                    <Users className="w-6 h-6 text-primary" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-white">{group.name}</h3>
                                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-500">{group.type.replace('_', ' ')} • {group.role}</span>
                                </div>
                            </div>
                            <ArrowRight className="w-5 h-5 text-slate-600 group-hover:text-indigo-400 transition-colors" />
                        </button>
                    ))}
                </div>
            </div>
        </HubErrorBoundary>
    );
}
