"use client";

import { AlertTriangle, Phone, Mail, Clock } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface AtRiskMember {
    id: string;
    name: string;
    image?: string;
    lastSeen: string; // Date string
    daysAbsent: number;
    phone?: string;
    email?: string;
    status: string;
}

interface AtRiskMembersListProps {
    members: AtRiskMember[];
}

export default function AtRiskMembersList({ members }: AtRiskMembersListProps) {
    if (!members.length) {
        return (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm h-full flex flex-col justify-center items-center text-center">
                <div className="bg-green-100 p-3 rounded-full mb-3">
                    <Clock className="w-6 h-6 text-green-600" />
                </div>
                <h3 className="text-lg font-bold text-foreground">Retention is High!</h3>
                <p className="text-sm text-slate-500 mt-1">No members are currently flagged as "At-Risk" (absent 4+ weeks).</p>
            </div>
        )
    }

    return (
        <div className="bg-white border border-red-100 rounded-2xl shadow-sm h-full flex flex-col overflow-hidden">
            <div className="p-4 border-b border-red-50 bg-red-50/30 flex justify-between items-center">
                <h3 className="font-bold text-red-900 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-red-600" />
                    At-Risk Members
                    <span className="bg-red-100 text-red-700 text-xs px-2 py-0.5 rounded-full">{members.length}</span>
                </h3>
                <button className="text-xs font-medium text-red-600 hover:text-red-700">View All</button>
            </div>

            <div className="overflow-y-auto flex-1 p-2">
                {members.map((member) => (
                    <div key={member.id} className="flex items-center gap-3 p-3 hover:bg-slate-50 rounded-xl transition-colors group">
                        <Avatar className="h-10 w-10 border border-slate-100">
                            <AvatarImage src={member.image} alt={member.name} />
                            <AvatarFallback className="bg-red-100 text-red-600 font-bold">{member.name.substring(0, 2).toUpperCase()}</AvatarFallback>
                        </Avatar>

                        <div className="flex-1 min-w-0">
                            <p className="font-semibold text-foreground truncate">{member.name}</p>
                            <p className="text-xs text-red-500 font-medium">Absent {member.daysAbsent} days</p>
                        </div>

                        <div className="flex gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                            {member.phone && (
                                <a href={`tel:${member.phone}`} className="p-2 hover:bg-white hover:shadow-sm rounded-full text-slate-400 hover:text-green-600 border border-transparent hover:border-slate-200 transition-all" title="Call">
                                    <Phone className="w-4 h-4" />
                                </a>
                            )}
                            {member.email && (
                                <a href={`mailto:${member.email}`} className="p-2 hover:bg-white hover:shadow-sm rounded-full text-slate-400 hover:text-primary/80 border border-transparent hover:border-slate-200 transition-all" title="Email">
                                    <Mail className="w-4 h-4" />
                                </a>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            <div className="p-3 bg-slate-50 border-t border-slate-100 text-center">
                <p className="text-xs text-slate-500">
                    These members haven't checked in for <span className="font-bold">30+ days</span>.
                </p>
            </div>
        </div>
    );
}
