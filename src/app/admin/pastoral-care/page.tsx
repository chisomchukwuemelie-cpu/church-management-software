
"use client";

import { useEffect, useState } from "react";
import {
    Users,
    Phone,
    Calendar,
    MessageSquare,
    AlertCircle,
    CheckCircle2,
    Clock,
    MoreVertical,
    UserMinus,
    Search
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { getAtRiskMembers, createWelfareTask, getWelfareStats } from "@/app/actions/welfare";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function PastoralCarePage() {
    const [atRisk, setAtRisk] = useState<any[]>([]);
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");

    useEffect(() => {
        const load = async () => {
            try {
                const [members, welfareStats] = await Promise.all([
                    getAtRiskMembers(2), // Threshold: 2 weeks
                    getWelfareStats()
                ]);
                setAtRisk(members);
                setStats(welfareStats);
            } catch (error) {
                toast.error("Failed to load welfare data");
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

    const handleAction = async (memberId: string, type: "CALL" | "VISIT" | "MESSAGE") => {
        try {
            const result = await createWelfareTask(memberId, type);
            if (result.success) {
                toast.success(`${type} task assigned successfully`);
                // Update local state to show pending status
                setAtRisk(prev => prev.map(m => m.id === memberId ? { ...m, hasPendingFollowUp: true } : m));
            } else {
                toast.error(result.error);
            }
        } catch (error) {
            toast.error("Something went wrong");
        }
    };

    const filteredMembers = atRisk.filter(m =>
        m.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (loading) return <div className="p-8 text-center">Loading Pastoral Care Hub...</div>;

    return (
        <div className="p-6 lg:p-8 space-y-8 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight mb-1">Pastoral Care & Welfare</h1>
                    <p className="text-slate-500 font-medium">Monitoring member retention and coordinating follow-ups.</p>
                </div>
                <div className="flex items-center gap-3">
                    <Button variant="outline" className="rounded-xl">
                        <Calendar className="mr-2 h-4 w-4" /> View Welfare Schedule
                    </Button>
                </div>
            </div>

            {/* Welfare Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="rounded-[2rem] border-slate-200 shadow-sm">
                    <CardContent className="pt-6">
                        <div className="flex items-center justify-between mb-4">
                            <div className="p-2 bg-rose-50 rounded-xl">
                                <UserMinus className="h-6 w-6 text-rose-600" />
                            </div>
                            <Badge variant="secondary" className="bg-rose-100 text-rose-700 border-none font-bold">URGENT</Badge>
                        </div>
                        <div className="space-y-1">
                            <h3 className="text-3xl font-black">{atRisk.length}</h3>
                            <p className="text-sm font-bold text-slate-500 uppercase tracking-wider">Missing Members</p>
                        </div>
                        <p className="text-xs text-rose-500 mt-4 font-medium flex items-center gap-1">
                            <AlertCircle size={12} /> Haven&apos;t attended in 2+ weeks
                        </p>
                    </CardContent>
                </Card>

                <Card className="rounded-[2rem] border-slate-200 shadow-sm">
                    <CardContent className="pt-6">
                        <div className="flex items-center justify-between mb-4">
                            <div className="p-2 bg-indigo-50 rounded-xl">
                                <Clock className="h-6 w-6 text-indigo-600" />
                            </div>
                        </div>
                        <div className="space-y-1">
                            <h3 className="text-3xl font-black">{stats?.pendingFollowUps || 0}</h3>
                            <p className="text-sm font-bold text-slate-500 uppercase tracking-wider">Pending Actions</p>
                        </div>
                        <p className="text-xs text-slate-400 mt-4 font-medium capitalize">
                            Care tasks assigned to pastors & team
                        </p>
                    </CardContent>
                </Card>

                <Card className="rounded-[2rem] border-slate-200 shadow-sm bg-gradient-to-br from-indigo-600 to-violet-700 text-white border-none shadow-indigo-500/20">
                    <CardContent className="pt-6">
                        <div className="flex items-center justify-between mb-4">
                            <div className="p-2 bg-white/10 rounded-xl">
                                <CheckCircle2 className="h-6 w-6 text-white" />
                            </div>
                        </div>
                        <div className="space-y-1">
                            <h3 className="text-3xl font-black">{stats?.resolvedRecently || 0}</h3>
                            <p className="text-sm font-bold text-indigo-200 uppercase tracking-wider">Restored Recently</p>
                        </div>
                        <p className="text-xs text-indigo-100 mt-4 font-medium flex items-center gap-1">
                            Resolved in the last 30 days
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* At Risk Table */}
            <Card className="rounded-[2rem] border-slate-200 shadow-sm overflow-hidden">
                <CardHeader className="border-b border-slate-100 flex flex-row items-center justify-between bg-slate-50/50">
                    <div>
                        <CardTitle className="text-xl">Retention Alert List</CardTitle>
                        <CardDescription>Members who haven&apos;t attended service recently.</CardDescription>
                    </div>
                    <div className="relative w-64">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <input
                            className="w-full bg-white border border-slate-200 rounded-xl py-2 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all font-medium"
                            placeholder="Filter by name..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                </CardHeader>
                <CardContent className="p-0">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="bg-slate-50/30 text-slate-500 text-[10px] font-bold uppercase tracking-widest border-b border-slate-100">
                                    <th className="px-6 py-4 text-left">Member</th>
                                    <th className="px-6 py-4 text-left">Last Seen</th>
                                    <th className="px-6 py-4 text-left">Contact</th>
                                    <th className="px-6 py-4 text-left">Status</th>
                                    <th className="px-6 py-4 text-right">Quick Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {filteredMembers.map((member) => (
                                    <tr key={member.id} className="group hover:bg-slate-50/50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <Avatar className="h-10 w-10 border border-slate-200">
                                                    <AvatarImage src={member.avatar} />
                                                    <AvatarFallback className="bg-slate-100 text-slate-600 font-bold">
                                                        {member.name.split(' ').map((n: string) => n[0]).join('')}
                                                    </AvatarFallback>
                                                </Avatar>
                                                <div>
                                                    <p className="font-bold text-slate-900">{member.name}</p>
                                                    <p className="text-xs text-slate-400 font-medium">{member.status}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2 text-rose-600 font-bold text-sm">
                                                <Clock size={14} />
                                                {member.daysSinceLastSeen}+ Days
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="space-y-1">
                                                <p className="text-sm font-medium text-slate-700 flex items-center gap-2">
                                                    <Phone size={12} className="text-slate-400" /> {member.phone || "No phone"}
                                                </p>
                                                <p className="text-xs text-slate-400 flex items-center gap-2">
                                                    <MessageSquare size={12} className="text-slate-400" /> {member.email || "No email"}
                                                </p>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            {member.hasPendingFollowUp ? (
                                                <Badge className="bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100 flex items-center gap-1 w-fit">
                                                    <Clock size={10} /> Following Up
                                                </Badge>
                                            ) : (
                                                <Badge variant="outline" className="text-slate-400 border-slate-200 font-medium">No Active Task</Badge>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <Button
                                                    size="icon"
                                                    variant="ghost"
                                                    className="h-8 w-8 rounded-lg hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
                                                    onClick={() => handleAction(member.id, "CALL")}
                                                    disabled={member.hasPendingFollowUp}
                                                    title="Assign Follow-up Call"
                                                >
                                                    <Phone size={16} />
                                                </Button>
                                                <Button
                                                    size="icon"
                                                    variant="ghost"
                                                    className="h-8 w-8 rounded-lg hover:bg-emerald-50 hover:text-emerald-600 transition-colors"
                                                    onClick={() => handleAction(member.id, "VISIT")}
                                                    disabled={member.hasPendingFollowUp}
                                                    title="Schedule Visitation"
                                                >
                                                    <Users size={16} />
                                                </Button>
                                                <Button
                                                    size="icon"
                                                    variant="ghost"
                                                    className="h-8 w-8 rounded-lg hover:bg-amber-50 hover:text-amber-600 transition-colors"
                                                    disabled={member.hasPendingFollowUp}
                                                    title="Send SMS"
                                                >
                                                    <MessageSquare size={16} />
                                                </Button>
                                                <Button size="icon" variant="ghost" className="h-8 w-8 rounded-lg">
                                                    <MoreVertical size={16} />
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {filteredMembers.length === 0 && (
                            <div className="p-12 text-center">
                                <Users className="mx-auto h-12 w-12 text-slate-200 mb-4" />
                                <h3 className="text-lg font-bold text-slate-900">All clear!</h3>
                                <p className="text-slate-500">Every member has been active recently.</p>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
