"use client";

import { useState, useEffect, useTransition } from "react";
import { Plus, Search, Users, Calendar, CheckSquare, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { createMeetingReport, getMeetingReports } from "@/app/actions/reports";
import { getEventsForQR } from "@/app/actions/qr";
import { toast } from "sonner";

export default function MeetingReportsTab() {
    const [reports, setReports] = useState<any[]>([]);
    const [events, setEvents] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [isPending, startTransition] = useTransition();

    // Form State
    const [selectedEventId, setSelectedEventId] = useState("");
    const [summary, setSummary] = useState("");
    const [decisions, setDecisions] = useState("");
    const [actionItems, setActionItems] = useState("");
    const [attendanceCount, setAttendanceCount] = useState(0);

    useEffect(() => {
        loadReports();
        loadEvents();
    }, []);

    async function loadReports() {
        setLoading(true);
        try {
            const data = await getMeetingReports();
            setReports(data);
        } catch (error) {
            toast.error("Failed to load meeting minutes");
        } finally {
            setLoading(false);
        }
    }

    async function loadEvents() {
        try {
            const data = await getEventsForQR();
            setEvents(data);
        } catch (error) {
            console.error("Failed to load events");
        }
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!selectedEventId) {
            toast.error("Please select an event");
            return;
        }
        startTransition(async () => {
            const result = await createMeetingReport({
                eventId: selectedEventId,
                summary,
                attendanceCount: Number(attendanceCount),
                decisions,
                actionItems
            });

            if (result.success) {
                toast.success("Meeting minutes saved");
                setIsCreateOpen(false);
                setSummary("");
                setDecisions("");
                setActionItems("");
                setAttendanceCount(0);
                setSelectedEventId("");
                loadReports();
            } else {
                toast.error("Failed to save minutes");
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
                        placeholder="Search meetings..."
                    />
                </div>
                <button
                    onClick={() => setIsCreateOpen(true)}
                    className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors"
                >
                    <Plus className="w-4 h-4" />
                    Record Minutes
                </button>
            </div>

            {/* List View */}
            {loading ? (
                <div className="flex justify-center p-12"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>
            ) : reports.length === 0 ? (
                <div className="text-center p-12 bg-slate-50 rounded-xl border border-slate-100 border-dashed">
                    <Users className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                    <h3 className="text-foreground font-medium">No meeting records</h3>
                    <p className="text-slate-500 text-sm">Start recording minutes and action items from church meetings.</p>
                </div>
            ) : (
                <div className="grid gap-4">
                    {reports.map((report) => (
                        <div key={report.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow cursor-default">
                            <div className="flex justify-between items-start mb-3">
                                <div>
                                    <h4 className="font-semibold text-foreground line-clamp-1">{report.summary.slice(0, 50)}...</h4>
                                    <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
                                        <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {format(new Date(report.createdAt), "MMM d, yyyy")}</span>
                                        <span className="flex items-center gap-1"><Users className="w-3 h-3" /> {report.attendanceCount} Attendees</span>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-3 text-sm">
                                {report.decisions && (
                                    <div className="bg-emerald-50/50 p-3 rounded-lg border border-emerald-100/50">
                                        <p className="font-medium text-emerald-800 text-xs mb-1 flex items-center gap-1"><CheckSquare className="w-3 h-3" /> Key Decisions</p>
                                        <p className="text-slate-700 whitespace-pre-wrap">{report.decisions}</p>
                                    </div>
                                )}
                                {report.actionItems && (
                                    <div className="bg-blue-50/50 p-3 rounded-lg border border-blue-100/50">
                                        <p className="font-medium text-blue-800 text-xs mb-1">Action Items</p>
                                        <p className="text-slate-700 whitespace-pre-wrap">{report.actionItems}</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Create Dialog */}
            {isCreateOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
                        <div className="p-4 border-b border-slate-100 flex justify-between items-center shrink-0">
                            <h3 className="font-semibold text-lg">Record Meeting Minutes</h3>
                            <button onClick={() => setIsCreateOpen(false)} className="text-slate-400 hover:text-slate-600">✕</button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
                            <div className="flex gap-4">
                                <div className="flex-1">
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Event / Service</label>
                                    <select
                                        required
                                        value={selectedEventId}
                                        onChange={e => setSelectedEventId(e.target.value)}
                                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 bg-white"
                                    >
                                        <option value="">Select event...</option>
                                        {events.map(ev => (
                                            <option key={ev.id} value={ev.id}>
                                                {ev.title} — {format(new Date(ev.date), "MMM d")}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div className="flex-1">
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Attendance Count</label>
                                    <input
                                        type="number"
                                        min="0"
                                        required
                                        value={attendanceCount}
                                        onChange={e => setAttendanceCount(Number(e.target.value))}
                                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Meeting Summary</label>
                                <textarea
                                    required
                                    value={summary}
                                    onChange={e => setSummary(e.target.value)}
                                    rows={3}
                                    placeholder="Brief overview of the meeting..."
                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Key Decisions</label>
                                <textarea
                                    value={decisions}
                                    onChange={e => setDecisions(e.target.value)}
                                    rows={3}
                                    placeholder="- Decision 1..."
                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 bg-emerald-50/30"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Action Items</label>
                                <textarea
                                    value={actionItems}
                                    onChange={e => setActionItems(e.target.value)}
                                    rows={3}
                                    placeholder="- Task for [Name]..."
                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 bg-blue-50/30"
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
                                    className="px-4 py-2 text-sm font-medium text-primary-foreground bg-primary hover:bg-primary/90 rounded-lg disabled:opacity-50 flex items-center gap-2"
                                >
                                    {isPending && <Loader2 className="w-4 h-4 animate-spin" />}
                                    Save Minutes
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
