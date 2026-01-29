"use client";

import { useState, useEffect, useTransition } from "react";
import { Plus, Search, Calendar, User, Phone, CheckCircle, Clock } from "lucide-react";
import { format } from "date-fns";
import { createFollowUp, getPendingFollowUps } from "@/app/actions/reports";
import { toast } from "sonner";
import { searchMembers } from "@/app/actions/people"; // Need to make sure this exists or import from correct place

export default function FollowUpsTab() {
    const [followUps, setFollowUps] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [isPending, startTransition] = useTransition();

    // Form Stats
    const [memberSearch, setMemberSearch] = useState("");
    const [foundMembers, setFoundMembers] = useState<any[]>([]);
    const [selectedMember, setSelectedMember] = useState<any>(null);
    const [type, setType] = useState("CALL");
    const [notes, setNotes] = useState("");
    const [scheduledFor, setScheduledFor] = useState(format(new Date(), "yyyy-MM-dd"));

    // Fetch reports on mount
    useEffect(() => {
        loadFollowUps();
    }, []);

    // Search members debounce
    useEffect(() => {
        if (memberSearch.length > 2) {
            const timer = setTimeout(async () => {
                const results = await searchMembers(memberSearch);
                setFoundMembers(results);
            }, 300);
            return () => clearTimeout(timer);
        } else {
            setFoundMembers([]);
        }
    }, [memberSearch]);

    async function loadFollowUps() {
        setLoading(true);
        try {
            const data = await getPendingFollowUps();
            setFollowUps(data);
        } catch (error) {
            toast.error("Failed to load follow ups");
        } finally {
            setLoading(false);
        }
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!selectedMember) {
            toast.error("Please select a member");
            return;
        }

        startTransition(async () => {
            const result = await createFollowUp({
                memberId: selectedMember.id,
                type,
                notes,
                scheduledFor: new Date(scheduledFor),
                assignedToId: "user-1" // HARDCODED
            });

            if (result.success) {
                toast.success("Follow up scheduled");
                setIsCreateOpen(false);
                setNotes("");
                setMemberSearch("");
                setSelectedMember(null);
                loadFollowUps();
            } else {
                toast.error("Failed to schedule follow up");
            }
        });
    }

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            {/* Action Bar */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="relative w-full sm:w-72">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                        className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                        placeholder="Search follow ups..."
                    />
                </div>
                <button
                    onClick={() => setIsCreateOpen(true)}
                    className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors"
                >
                    <Plus className="w-4 h-4" />
                    New Task
                </button>
            </div>

            {/* List View */}
            {loading ? (
                <div className="flex justify-center p-12"><Clock className="w-6 h-6 animate-spin text-muted-foreground" /></div>
            ) : followUps.length === 0 ? (
                <div className="text-center p-12 bg-slate-50 rounded-xl border border-slate-100 border-dashed">
                    <CheckCircle className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                    <h3 className="text-slate-900 font-medium">All caught up!</h3>
                    <p className="text-slate-500 text-sm">No pending follow-ups required.</p>
                </div>
            ) : (
                <div className="grid gap-3">
                    {followUps.map((task) => (
                        <div key={task.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between group hover:border-primary/20 transition-colors">
                            <div className="flex items-center gap-4">
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${task.type === 'CALL' ? 'bg-blue-100 text-blue-600' : 'bg-orange-100 text-orange-600'}`}>
                                    {task.type === 'CALL' ? <Phone className="w-5 h-5" /> : <User className="w-5 h-5" />}
                                </div>
                                <div>
                                    <h4 className="font-semibold text-slate-900">{task.member?.firstName} {task.member?.lastName}</h4>
                                    <p className="text-sm text-slate-500 line-clamp-1">{task.notes}</p>
                                </div>
                            </div>
                            <div className="text-right flex flex-col items-end gap-1">
                                <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${new Date(task.scheduledFor) < new Date() ? "bg-rose-100 text-rose-700" : "bg-slate-100 text-slate-600"}`}>
                                    {new Date(task.scheduledFor) < new Date() ? "Overdue" : "Scheduled"}
                                </span>
                                <span className="text-xs text-slate-400 flex items-center gap-1">
                                    <Calendar className="w-3 h-3" /> {format(new Date(task.scheduledFor), "MMM d")}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Create Dialog */}
            {isCreateOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                        <div className="p-4 border-b border-slate-100 flex justify-between items-center">
                            <h3 className="font-semibold text-lg">Schedule Follow Up</h3>
                            <button onClick={() => setIsCreateOpen(false)} className="text-slate-400 hover:text-slate-600">✕</button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            {/* Member Search */}
                            <div className="relative">
                                <label className="block text-sm font-medium text-slate-700 mb-1">Select Member</label>
                                {selectedMember ? (
                                    <div className="flex justify-between items-center p-2 bg-slate-50 border rounded-lg">
                                        <span className="font-medium text-slate-900">{selectedMember.firstName} {selectedMember.lastName}</span>
                                        <button type="button" onClick={() => { setSelectedMember(null); setMemberSearch(""); }} className="text-slate-400 hover:text-rose-500">Change</button>
                                    </div>
                                ) : (
                                    <>
                                        <input
                                            value={memberSearch}
                                            onChange={e => setMemberSearch(e.target.value)}
                                            placeholder="Type name to search..."
                                            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20"
                                        />
                                        {foundMembers.length > 0 && (
                                            <div className="absolute top-full left-0 right-0 bg-white border border-slate-200 rounded-lg shadow-lg mt-1 max-h-48 overflow-y-auto z-10">
                                                {foundMembers.map(m => (
                                                    <div
                                                        key={m.id}
                                                        onClick={() => { setSelectedMember(m); setFoundMembers([]); }}
                                                        className="p-2 hover:bg-slate-50 cursor-pointer text-sm"
                                                    >
                                                        {m.firstName} {m.lastName} <span className="text-xs text-slate-400">({m.status})</span>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Task Type</label>
                                    <select
                                        value={type}
                                        onChange={e => setType(e.target.value)}
                                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 bg-white"
                                    >
                                        <option value="CALL">Phone Call</option>
                                        <option value="VISIT">Visitation</option>
                                        <option value="MESSAGE">Message</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Due Date</label>
                                    <input
                                        type="date"
                                        value={scheduledFor}
                                        onChange={e => setScheduledFor(e.target.value)}
                                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Notes / Context</label>
                                <textarea
                                    value={notes}
                                    onChange={e => setNotes(e.target.value)}
                                    rows={3}
                                    placeholder="Reason for follow up..."
                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20"
                                />
                            </div>

                            <div className="flex justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setIsCreateOpen(false)}
                                    className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 rounded-lg"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isPending}
                                    className="px-4 py-2 text-sm font-medium text-white bg-primary hover:bg-primary/90 rounded-lg disabled:opacity-50"
                                >
                                    {isPending ? "Scheduling..." : "Create Task"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
