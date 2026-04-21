"use client";

import { useState, useEffect } from "react";
import {
    ArrowLeft,
    Mail,
    Phone,
    MapPin,
    Calendar,
    Clock,
    MessageSquare,
    User,
    Heart,
    Briefcase,
    Shield,
    PenSquare,
    TrendingUp
} from "lucide-react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { format } from "date-fns";
import { getPerson, addNote } from "@/app/actions/people";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { toast } from "sonner";

export default function PersonProfilePage() {
    const params = useParams();
    const id = params.id as string;
    const [person, setPerson] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [noteContent, setNoteContent] = useState("");
    const [isSubmittingNote, setIsSubmittingNote] = useState(false);

    const loadPerson = async () => {
        if (!id) return;
        setLoading(true); // Don't wipe screen on re-fetch, maybe handle smarter?
        const res = await getPerson(id);
        setPerson(res);
        setLoading(false);
    };

    useEffect(() => {
        loadPerson();
    }, [id]);

    const handleAddNote = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!noteContent.trim()) return;

        setIsSubmittingNote(true);
        const res = await addNote(id, noteContent);
        if (res.success) {
            toast.success("Note added");
            setNoteContent("");
            loadPerson(); // Refresh to show new note
        } else {
            toast.error("Failed to add note");
        }
        setIsSubmittingNote(false);
    };

    if (loading && !person) {
        return <div className="p-12 text-center text-slate-500">Loading profile...</div>;
    }

    if (!person) {
        return <div className="p-12 text-center text-slate-500">Person not found</div>;
    }

    return (
        <div className="min-h-screen bg-slate-50/50 pb-20">
            {/* Header / Cover */}
            <div className="bg-white border-b border-slate-200">
                <div className="max-w-7xl mx-auto px-6 py-6">
                    <Link href="/admin/people" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-primary/80 mb-6 transition-colors">
                        <ArrowLeft className="w-4 h-4" />
                        Back to Directory
                    </Link>

                    <div className="flex flex-col md:flex-row gap-8 items-start">
                        <Avatar className="w-32 h-32 border-4 border-white shadow-xl bg-slate-100">
                            <AvatarImage src={person.avatar} />
                            <AvatarFallback className="text-4xl bg-indigo-100 text-primary font-bold">
                                {person.firstName[0]}{person.lastName[0]}
                            </AvatarFallback>
                        </Avatar>

                        <div className="flex-1 space-y-4">
                            <div>
                                <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
                                    {person.title} {person.firstName} {person.lastName}
                                    <Badge status={person.status} />
                                </h1>
                                <p className="text-slate-500 flex items-center gap-2 mt-1">
                                    {person.occupation && <><Briefcase className="w-3 h-3" /> {person.occupation} •</>}
                                    {person.age && <>{person.age} years old •</>}
                                    Member since {format(new Date(person.joinedAt), "MMM yyyy")}
                                </p>
                            </div>

                            <div className="flex flex-wrap gap-4 text-sm text-slate-600">
                                {person.email && (
                                    <div className="flex items-center gap-2 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
                                        <Mail className="w-4 h-4 text-slate-400" />
                                        {person.email}
                                    </div>
                                )}
                                {person.phone && (
                                    <div className="flex items-center gap-2 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
                                        <Phone className="w-4 h-4 text-slate-400" />
                                        {person.phone}
                                    </div>
                                )}
                                {person.address && (
                                    <div className="flex items-center gap-2 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
                                        <MapPin className="w-4 h-4 text-slate-400" />
                                        {person.address}
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="flex gap-3">
                            <Link
                                href={`/admin/people/${id}/edit`}
                                className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors shadow-sm flex items-center justify-center"
                            >
                                Edit Profile
                            </Link>
                            <button className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors shadow-lg shadow-indigo-500/20">
                                Contact
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content Areas */}
            <div className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Left Column: Stats & Info */}
                <div className="space-y-6">
                    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                        <h3 className="font-bold text-foreground mb-4 flex items-center gap-2">
                            <Shield className="w-4 h-4 text-primary" />
                            About
                        </h3>
                        <div className="space-y-4 text-sm">
                            <div className="flex justify-between border-b border-slate-50 pb-2">
                                <span className="text-slate-500">Gender</span>
                                <span className="font-medium text-foreground capitalize">{person.gender?.toLowerCase() || "N/A"}</span>
                            </div>
                            <div className="flex justify-between border-b border-slate-50 pb-2">
                                <span className="text-slate-500">Marital Status</span>
                                <span className="font-medium text-foreground capitalize">{person.maritalStatus?.toLowerCase() || "N/A"}</span>
                            </div>
                            <div className="flex justify-between border-b border-slate-50 pb-2">
                                <span className="text-slate-500">Birthday</span>
                                <span className="font-medium text-foreground">{person.dob ? format(new Date(person.dob), "MMM d") : "N/A"}</span>
                            </div>
                            <div className="flex justify-between border-b border-slate-50 pb-2">
                                <span className="text-slate-500">Anniversary</span>
                                <span className="font-medium text-foreground">{person.anniversary ? format(new Date(person.anniversary), "MMM d") : "N/A"}</span>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                        <h3 className="font-bold text-foreground mb-4 flex items-center gap-2">
                            <User className="w-4 h-4 text-primary" />
                            Household
                        </h3>
                        {person.household ? (
                            <div className="space-y-4">
                                <p className="text-sm font-medium text-foreground flex items-center gap-2">
                                    <Briefcase className="w-4 h-4 text-slate-400" />
                                    {person.household.name}
                                </p>
                                <div className="space-y-2">
                                    {person.household.members.map((fam: any) => (
                                        <Link key={fam.id} href={`/admin/people/${fam.id}`} className="flex items-center gap-3 p-2 hover:bg-slate-50 rounded-lg transition-colors group">
                                            <Avatar className="w-8 h-8 rounded-full border border-slate-100">
                                                <AvatarFallback className="bg-slate-100 text-xs text-slate-500">{fam.firstName[0]}</AvatarFallback>
                                            </Avatar>
                                            <div className="flex-1">
                                                <p className="text-sm font-medium text-slate-700 group-hover:text-indigo-600 transition-colors">{fam.firstName} {fam.lastName}</p>
                                                <p className="text-[10px] text-slate-500 capitalize">{fam.isHouseholdHead ? "Head of Household" : "Member"}</p>
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <div className="text-center py-6 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                                <p className="text-sm text-slate-500">No household assigned</p>
                                <button className="text-xs text-primary font-bold mt-2 hover:underline">Assign to Household</button>
                            </div>
                        )}
                    </div>

                    {/* Engagement Score Card */}
                    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 opacity-10">
                            <TrendingUp className="w-24 h-24 text-primary" />
                        </div>
                        <h3 className="font-bold text-foreground mb-4 flex items-center gap-2 relative z-10">
                            <TrendingUp className="w-4 h-4 text-primary" />
                            Engagement Score
                        </h3>

                        <div className="flex items-center gap-6 relative z-10">
                            <div className="relative w-20 h-20 flex items-center justify-center">
                                {/* Simple Ring Chart */}
                                <svg className="w-full h-full" viewBox="0 0 36 36">
                                    <path
                                        className="text-slate-100"
                                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="3.8"
                                    />
                                    <path
                                        className={`${(person.engagement?.score || 0) >= 70 ? "text-emerald-500" : (person.engagement?.score || 0) >= 40 ? "text-amber-500" : "text-red-500"} transition-all duration-1000 ease-out`}
                                        strokeDasharray={`${person.engagement?.score || 0}, 100`}
                                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="3.8"
                                    />
                                </svg>
                                <span className="absolute text-xl font-bold text-foreground">{person.engagement?.score || 0}</span>
                            </div>
                            <div className="space-y-1">
                                <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Health Status</p>
                                <p className={`text-lg font-bold ${(person.engagement?.score || 0) >= 70 ? "text-emerald-600" : (person.engagement?.score || 0) >= 40 ? "text-amber-600" : "text-red-600"}`}>
                                    {(person.engagement?.score || 0) >= 70 ? "Core Member" : (person.engagement?.score || 0) >= 40 ? "Consistent" : "At Risk"}
                                </p>
                                <p className="text-[10px] text-slate-400">Based on recently attended events & roles</p>
                            </div>
                        </div>

                        <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                            <div className="bg-slate-50 p-2 rounded-lg border border-slate-100">
                                <span className="block text-slate-400">Attendance</span>
                                <span className="font-bold text-slate-700">{person.engagement?.breakdown?.attendance?.count || 0} / {person.engagement?.breakdown?.attendance?.total || 0}</span>
                            </div>
                            <div className="bg-slate-50 p-2 rounded-lg border border-slate-100">
                                <span className="block text-slate-400">Depts</span>
                                <span className="font-bold text-slate-700">{person.engagement?.breakdown?.department?.count || 0}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Middle & Right: Timeline & Notes */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Add Note Input */}
                    <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
                        <form onSubmit={handleAddNote}>
                            <div className="relative">
                                <MessageSquare className="absolute top-3 left-3 w-4 h-4 text-slate-400" />
                                <textarea
                                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm min-h-[100px] resize-none"
                                    placeholder="Add a pastoral note, visit record, or interaction detail..."
                                    value={noteContent}
                                    onChange={(e) => setNoteContent(e.target.value)}
                                />
                            </div>
                            <div className="flex justify-between items-center mt-3 px-1">
                                <div className="flex gap-2 text-xs text-slate-500">
                                    <button type="button" className="hover:bg-slate-100 px-2 py-1 rounded">Pastoral</button>
                                    <button type="button" className="hover:bg-slate-100 px-2 py-1 rounded">Visitation</button>
                                </div>
                                <button
                                    disabled={isSubmittingNote || !noteContent.trim()}
                                    className="px-4 py-2 bg-primary text-primary-foreground text-xs font-bold rounded-lg hover:bg-primary/90 disabled:opacity-50 transition-colors shadow-lg shadow-indigo-500/20"
                                >
                                    {isSubmittingNote ? "Saving..." : "Save Note"}
                                </button>
                            </div>
                        </form>
                    </div>

                    {/* Timeline */}
                    <div className="space-y-6">
                        <h3 className="font-bold text-foreground flex items-center gap-2">
                            <Clock className="w-4 h-4 text-slate-400" />
                            Timeline & History
                        </h3>

                        <div className="relative border-l-2 border-slate-200 ml-3 space-y-8 pb-8">
                            {person.notes && person.notes.length > 0 ? (
                                person.notes.map((note: any) => (
                                    <div key={note.id} className="relative pl-8">
                                        <div className="absolute -left-[9px] top-0 h-4 w-4 rounded-full bg-white border-2 border-primary"></div>
                                        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                                            <div className="flex justify-between items-start mb-2">
                                                <span className="text-[10px] font-bold px-2 py-1 bg-indigo-50 text-primary rounded-full uppercase tracking-wider">{note.type}</span>
                                                <span className="text-xs text-slate-400">{format(new Date(note.createdAt), "MMM d, yyyy • h:mm a")}</span>
                                            </div>
                                            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">{note.content}</p>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="pl-8 text-slate-400 italic text-sm">No recent history or notes.</div>
                            )}

                            {/* Joined Event */}
                            <div className="relative pl-8">
                                <div className="absolute -left-[9px] top-0 h-4 w-4 rounded-full bg-slate-200 border-2 border-slate-300"></div>
                                <div className="py-1">
                                    <p className="text-sm text-foreground">Joined <span className="font-bold">Rhema Suite</span></p>
                                    <p className="text-xs text-slate-500">{format(new Date(person.joinedAt), "MMMM d, yyyy")}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function Badge({ status }: { status: string }) {
    const styles: Record<string, string> = {
        MEMBER: "bg-emerald-50 text-emerald-700 border-emerald-200",
        VISITOR: "bg-blue-50 text-blue-700 border-blue-200",
        ARCHIVED: "bg-slate-50 text-slate-600 border-slate-200",
        REGULAR: "bg-purple-50 text-purple-700 border-purple-200"
    };

    return (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${styles[status] || styles.VISITOR}`}>
            {status}
        </span>
    );
}
