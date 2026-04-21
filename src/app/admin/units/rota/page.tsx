
"use client";

import { useEffect, useState, useCallback } from "react";
import {
    Calendar,
    Users,
    Plus,
    Trash2,
    CheckCircle2,
    XCircle,
    Clock,
    Search,
    ChevronLeft,
    ChevronRight,
    UserPlus,
    Bell
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
    getRotaData,
    getUpcomingEvents,
    assignVolunteer,
    removeAssignment,
    updateAssignmentStatus
} from "@/app/actions/rota";
import { searchMembers } from "@/app/actions/people";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { format, addDays, startOfWeek, endOfWeek, isSameDay } from "date-fns";

const ROLES = ["Lead Singer", "Backup", "Keyboard", "Drums", "Bass", "Sound Tech", "Camera", "Lead Usher", "Usher", "Greeter"];

export default function RotaPage() {
    const [events, setEvents] = useState<any[]>([]);
    const [rota, setRota] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [currentWeek, setCurrentWeek] = useState(new Date());

    // Assignment Form State
    const [isAssigning, setIsAssigning] = useState(false);
    const [selectedEvent, setSelectedEvent] = useState<string>("");
    const [selectedRole, setSelectedRole] = useState(ROLES[0]);
    const [memberSearch, setMemberSearch] = useState("");
    const [searchResults, setSearchResults] = useState<any[]>([]);
    const [selectedMember, setSelectedMember] = useState<any>(null);

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const start = startOfWeek(currentWeek);
            const end = endOfWeek(currentWeek);
            const [upcomingEvents, rotaData] = await Promise.all([
                getUpcomingEvents(),
                getRotaData(start, end)
            ]);
            setEvents(upcomingEvents);
            setRota(rotaData);
        } catch (error) {
            toast.error("Failed to load rota data");
        } finally {
            setLoading(false);
        }
    }, [currentWeek]);

    useEffect(() => {
        load();
    }, [load]);

    useEffect(() => {
        const timer = setTimeout(async () => {
            if (memberSearch.length > 1) {
                const results = await searchMembers(memberSearch);
                setSearchResults(results);
            } else {
                setSearchResults([]);
            }
        }, 300);
        return () => clearTimeout(timer);
    }, [memberSearch]);

    const handleAssign = async () => {
        if (!selectedEvent || !selectedMember || !selectedRole) {
            toast.error("Please select an event, member and role");
            return;
        }

        const res = await assignVolunteer({
            eventId: selectedEvent,
            memberId: selectedMember.id,
            role: selectedRole
        });

        if (res.success) {
            toast.success("Volunteer assigned!");
            setIsAssigning(false);
            setMemberSearch("");
            setSelectedMember(null);
            load();
        } else {
            toast.error(res.error);
        }
    };

    const handleDelete = async (id: string) => {
        const res = await removeAssignment(id);
        if (res.success) {
            toast.success("Assignment removed");
            load();
        }
    };

    const handleStatusUpdate = async (id: string, status: any) => {
        const res = await updateAssignmentStatus(id, status);
        if (res.success) {
            toast.success(`Status updated to ${status}`);
            load();
        }
    };

    if (loading && events.length === 0) return <div className="p-8 text-center">Loading Rota...</div>;

    const days = Array.from({ length: 7 }, (_, i) => addDays(startOfWeek(currentWeek), i));

    return (
        <div className="p-6 lg:p-8 space-y-8 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight mb-1 text-foreground">Volunteer Rota</h1>
                    <p className="text-slate-500 font-medium">Manage ministry schedules and team assignments.</p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="flex bg-white border border-slate-200 rounded-xl p-1 shadow-sm">
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setCurrentWeek(addDays(currentWeek, -7))}>
                            <ChevronLeft size={16} />
                        </Button>
                        <div className="px-4 py-1.5 text-sm font-bold text-slate-700">
                            {format(startOfWeek(currentWeek), "MMM d")} - {format(endOfWeek(currentWeek), "MMM d, yyyy")}
                        </div>
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setCurrentWeek(addDays(currentWeek, 7))}>
                            <ChevronRight size={16} />
                        </Button>
                    </div>
                    <Button className="rounded-xl bg-primary hover:bg-primary/90 shadow-lg shadow-indigo-500/20 text-primary-foreground" onClick={() => setIsAssigning(true)}>
                        <UserPlus className="mr-2 h-4 w-4" /> Assign Volunteer
                    </Button>
                </div>
            </div>

            {/* Rota Grid View */}
            <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
                {days.map((day) => {
                    const dayEvents = events.filter(e => isSameDay(new Date(e.date), day));
                    return (
                        <div key={day.toString()} className="space-y-4">
                            <div className="text-center p-3 rounded-2xl bg-slate-50 border border-slate-100">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{format(day, "EEE")}</p>
                                <p className={`text-lg font-black ${isSameDay(day, new Date()) ? "text-primary" : "text-foreground"}`}>
                                    {format(day, "d")}
                                </p>
                            </div>

                            {dayEvents.length > 0 ? dayEvents.map(event => (
                                <Card key={event.id} className="rounded-2xl border-slate-200 shadow-sm overflow-hidden">
                                    <div className="p-3 bg-slate-900 text-white border-none">
                                        <p className="text-[10px] font-bold text-slate-400 uppercase truncate">{event.name}</p>
                                        <p className="text-xs font-medium opacity-80">{format(new Date(event.date), "h:mm a")}</p>
                                    </div>
                                    <CardContent className="p-3 space-y-3">
                                        {rota.filter(r => r.eventId === event.id).length > 0 ? (
                                            rota.filter(r => r.eventId === event.id).map(assignment => (
                                                <div key={assignment.id} className="group relative p-2 bg-slate-50 rounded-xl border border-slate-100">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <Avatar className="h-6 w-6 border border-slate-200">
                                                            <AvatarImage src={assignment.member.avatar} />
                                                            <AvatarFallback className="text-[10px] bg-indigo-100 text-primary">
                                                                {assignment.member.firstName[0]}{assignment.member.lastName[0]}
                                                            </AvatarFallback>
                                                        </Avatar>
                                                        <div className="flex-1 min-w-0">
                                                            <p className="text-[11px] font-black text-foreground truncate">
                                                                {assignment.member.firstName} {assignment.member.lastName}
                                                            </p>
                                                            <p className="text-[10px] font-bold text-primary uppercase tracking-tighter">
                                                                {assignment.role}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <div className="flex items-center justify-between">
                                                        <Badge variant="outline" className={`text-[9px] px-1.5 py-0 border-none ${assignment.status === 'CONFIRMED' ? 'bg-emerald-100 text-emerald-700' :
                                                                assignment.status === 'DECLINED' ? 'bg-rose-100 text-rose-700' :
                                                                    'bg-amber-100 text-amber-700'
                                                            }`}>
                                                            {assignment.status}
                                                        </Badge>

                                                        <div className="hidden group-hover:flex items-center gap-1">
                                                            <button onClick={() => handleDelete(assignment.id)} className="text-slate-400 hover:text-rose-600 p-1">
                                                                <Trash2 size={12} />
                                                            </button>
                                                            <button
                                                                onClick={() => handleStatusUpdate(assignment.id, assignment.status === 'CONFIRMED' ? 'PENDING' : 'CONFIRMED')}
                                                                className="text-slate-400 hover:text-emerald-600 p-1"
                                                            >
                                                                <CheckCircle2 size={12} />
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            <div className="py-8 text-center italic text-slate-400 text-[10px]">
                                                No volunteers assigned
                                            </div>
                                        )}
                                        <Button variant="ghost" size="sm" className="w-full text-[10px] h-7 font-bold border-dashed border border-slate-200 rounded-lg hover:bg-slate-50" onClick={() => {
                                            setSelectedEvent(event.id);
                                            setIsAssigning(true);
                                        }}>
                                            <Plus size={12} className="mr-1" /> Add
                                        </Button>
                                    </CardContent>
                                </Card>
                            )) : (
                                <div className="h-32 border-2 border-dashed border-slate-100 rounded-2xl flex items-center justify-center opacity-40">
                                    <Calendar className="text-slate-300" size={24} />
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            {/* Assignment Dialog (Simplified version as inline Modal) */}
            {isAssigning && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setIsAssigning(false)}>
                    <div className="bg-white rounded-[2.5rem] p-8 max-w-md w-full shadow-2xl animate-in zoom-in-95" onClick={e => e.stopPropagation()}>
                        <h2 className="text-2xl font-black text-foreground mb-2">Assign Volunteer</h2>
                        <p className="text-slate-500 text-sm font-medium mb-6">Schedule a member for a ministry role.</p>

                        <div className="space-y-5">
                            <div className="space-y-2">
                                <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Select Event</label>
                                <select
                                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-primary font-bold"
                                    value={selectedEvent}
                                    onChange={(e) => setSelectedEvent(e.target.value)}
                                >
                                    <option value="">Choose an event...</option>
                                    {events.map(e => (
                                        <option key={e.id} value={e.id}>{e.name} ({format(new Date(e.date), "MMM d")})</option>
                                    ))}
                                </select>
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Ministry Role</label>
                                <select
                                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-primary font-bold"
                                    value={selectedRole}
                                    onChange={(e) => setSelectedRole(e.target.value)}
                                >
                                    {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                                </select>
                            </div>

                            <div className="space-y-2 relative">
                                <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Search Member</label>
                                <div className="relative">
                                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                    <input
                                        className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-primary font-bold"
                                        placeholder="Type name..."
                                        value={memberSearch}
                                        onChange={(e) => setMemberSearch(e.target.value)}
                                    />
                                </div>
                                {searchResults.length > 0 && !selectedMember && (
                                    <div className="absolute z-10 w-full mt-1 bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden max-h-48 overflow-y-auto">
                                        {searchResults.map(m => (
                                            <div
                                                key={m.id}
                                                className="p-3 hover:bg-slate-50 cursor-pointer flex items-center gap-3 border-b border-slate-50 last:border-none"
                                                onClick={() => {
                                                    setSelectedMember(m);
                                                    setMemberSearch(`${m.firstName} ${m.lastName}`);
                                                }}
                                            >
                                                <Avatar className="h-8 w-8">
                                                    <AvatarImage src={m.avatar} />
                                                    <AvatarFallback>{m.firstName[0]}{m.lastName[0]}</AvatarFallback>
                                                </Avatar>
                                                <span className="font-bold text-slate-700">{m.firstName} {m.lastName}</span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <div className="flex gap-4 pt-4">
                                <Button variant="ghost" className="flex-1 py-6 rounded-2xl font-bold" onClick={() => setIsAssigning(false)}>Cancel</Button>
                                <Button className="flex-1 py-6 rounded-2xl font-bold bg-primary hover:bg-primary/90 shadow-indigo-500/20 text-primary-foreground" onClick={handleAssign}>Assign Member</Button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
