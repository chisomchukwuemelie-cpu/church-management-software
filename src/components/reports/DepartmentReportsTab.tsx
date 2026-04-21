"use client";

import { useState, useEffect, useTransition } from "react";
import { Plus, Search, FileText, Calendar, User, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { createDepartmentReport, getDepartmentReports } from "@/app/actions/reports";
import { getDepartments } from "@/app/actions/units";
import { toast } from "sonner";

export default function DepartmentReportsTab() {
    const [reports, setReports] = useState<any[]>([]);
    const [departments, setDepartments] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [isPending, startTransition] = useTransition();

    // Form State
    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [selectedDeptId, setSelectedDeptId] = useState("");

    useEffect(() => {
        loadReports();
        loadDepartments();
    }, []);

    async function loadReports() {
        setLoading(true);
        try {
            const data = await getDepartmentReports();
            setReports(data);
        } catch (error) {
            toast.error("Failed to load reports");
        } finally {
            setLoading(false);
        }
    }

    async function loadDepartments() {
        try {
            const data = await getDepartments();
            setDepartments(data);
        } catch (error) {
            console.error("Failed to load departments");
        }
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!selectedDeptId) {
            toast.error("Please select a department");
            return;
        }
        startTransition(async () => {
            const result = await createDepartmentReport({
                departmentId: selectedDeptId,
                title,
                content,
            });

            if (result.success) {
                toast.success("Report submitted successfully");
                setIsCreateOpen(false);
                setTitle("");
                setContent("");
                setSelectedDeptId("");
                loadReports();
            } else {
                toast.error("Failed to submit report");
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
                        placeholder="Search reports..."
                    />
                </div>
                <button
                    onClick={() => setIsCreateOpen(true)}
                    className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors"
                >
                    <Plus className="w-4 h-4" />
                    New Report
                </button>
            </div>

            {/* List View */}
            {loading ? (
                <div className="flex justify-center p-12"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>
            ) : reports.length === 0 ? (
                <div className="text-center p-12 bg-slate-50 rounded-xl border border-slate-100 border-dashed">
                    <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                    <h3 className="text-foreground font-medium">No reports yet</h3>
                    <p className="text-slate-500 text-sm">Submit your first weekly department report above.</p>
                </div>
            ) : (
                <div className="grid gap-4">
                    {reports.map((report) => (
                        <div key={report.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow cursor-default">
                            <div className="flex justify-between items-start mb-2">
                                <div>
                                    <h4 className="font-semibold text-foreground">{report.title}</h4>
                                    <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
                                        <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {format(new Date(report.date), "MMM d, yyyy")}</span>
                                        <span className="flex items-center gap-1"><User className="w-3 h-3" /> {report.authorId || "Unknown"}</span>
                                        {report.department && <span className="px-2 py-0.5 bg-slate-100 rounded-full text-slate-600 font-medium">{report.department.name}</span>}
                                    </div>
                                </div>
                                <span className="bg-emerald-50 text-emerald-700 text-xs font-medium px-2 py-1 rounded-full border border-emerald-100">Submitted</span>
                            </div>
                            <p className="text-sm text-slate-600 line-clamp-2">{report.content}</p>
                        </div>
                    ))}
                </div>
            )}

            {/* Create Dialog */}
            {isCreateOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                        <div className="p-4 border-b border-slate-100 flex justify-between items-center">
                            <h3 className="font-semibold text-lg">New Department Report</h3>
                            <button onClick={() => setIsCreateOpen(false)} className="text-slate-400 hover:text-slate-600">✕</button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Department</label>
                                <select
                                    required
                                    value={selectedDeptId}
                                    onChange={e => setSelectedDeptId(e.target.value)}
                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 bg-white"
                                >
                                    <option value="">Select department...</option>
                                    {departments.map(dept => (
                                        <option key={dept.id} value={dept.id}>
                                            {dept.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Report Title</label>
                                <input
                                    required
                                    value={title}
                                    onChange={e => setTitle(e.target.value)}
                                    placeholder="e.g. Weekly Media Team Update"
                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Summary / Content</label>
                                <textarea
                                    required
                                    value={content}
                                    onChange={e => setContent(e.target.value)}
                                    rows={5}
                                    placeholder="Describe the activities, wins, and challenges..."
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
                                    className="px-4 py-2 text-sm font-medium text-primary-foreground bg-primary hover:bg-primary/90 rounded-lg disabled:opacity-50 flex items-center gap-2"
                                >
                                    {isPending && <Loader2 className="w-4 h-4 animate-spin" />}
                                    Submit Report
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
