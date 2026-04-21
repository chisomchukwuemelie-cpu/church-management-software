"use client";

import { useState, useEffect } from "react";
import { getTasks } from "@/app/actions/tasks";
import TaskCard from "./TaskCard";
import CreateTaskDialog from "./CreateTaskDialog";
import { Plus, ListFilter, LayoutGrid, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function TaskBoard() {
    const [tasks, setTasks] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [filterType, setFilterType] = useState("ALL");

    useEffect(() => {
        loadTasks();
    }, []);

    async function loadTasks() {
        setLoading(true);
        try {
            const data = await getTasks();
            setTasks(data);
        } catch (error) {
            toast.error("Failed to load tasks");
        } finally {
            setLoading(false);
        }
    }

    const pendingTasks = tasks.filter(t => t.status === "PENDING" && (filterType === "ALL" || t.type === filterType));
    const completedTasks = tasks.filter(t => t.status === "COMPLETED" && (filterType === "ALL" || t.type === filterType));

    return (
        <div className="space-y-6">
            {/* Header Actions */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="flex items-center gap-2 bg-white p-1 rounded-lg border border-slate-200">
                    <button
                        onClick={() => setFilterType("ALL")}
                        className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${filterType === "ALL" ? "bg-slate-100 text-foreground" : "text-slate-500 hover:text-slate-700"}`}
                    >
                        All
                    </button>
                    <button
                        onClick={() => setFilterType("DAILY")}
                        className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${filterType === "DAILY" ? "bg-slate-100 text-foreground" : "text-slate-500 hover:text-slate-700"}`}
                    >
                        Daily
                    </button>
                    <button
                        onClick={() => setFilterType("WEEKLY")}
                        className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${filterType === "WEEKLY" ? "bg-slate-100 text-foreground" : "text-slate-500 hover:text-slate-700"}`}
                    >
                        Weekly
                    </button>
                </div>

                <button
                    onClick={() => setIsCreateOpen(true)}
                    className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors shadow-lg shadow-indigo-500/20"
                >
                    <Plus className="w-4 h-4" />
                    New Task
                </button>
            </div>

            {/* Content */}
            {loading ? (
                <div className="flex justify-center p-12"><Loader2 className="w-6 h-6 animate-spin text-slate-400" /></div>
            ) : (
                <div className="grid md:grid-cols-2 gap-8">
                    {/* Pending Column */}
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <h3 className="font-semibold text-slate-700 flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-amber-500 text-white" />
                                To Do
                                <span className="bg-slate-100 text-slate-500 text-xs px-2 py-0.5 rounded-full">{pendingTasks.length}</span>
                            </h3>
                        </div>
                        <div className="space-y-3">
                            {pendingTasks.length === 0 ? (
                                <div className="p-8 border-2 border-dashed border-slate-100 rounded-xl text-center text-slate-400 text-sm">
                                    No pending tasks
                                </div>
                            ) : (
                                pendingTasks.map(task => (
                                    <TaskCard key={task.id} task={task} />
                                ))
                            )}
                        </div>
                    </div>

                    {/* Completed Column */}
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <h3 className="font-semibold text-slate-700 flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-emerald-500 text-white" />
                                Completed
                                <span className="bg-slate-100 text-slate-500 text-xs px-2 py-0.5 rounded-full">{completedTasks.length}</span>
                            </h3>
                        </div>
                        <div className="space-y-3 opacity-75">
                            {completedTasks.length === 0 ? (
                                <div className="p-8 border-2 border-dashed border-slate-100 rounded-xl text-center text-slate-400 text-sm">
                                    No completed tasks
                                </div>
                            ) : (
                                completedTasks.map(task => (
                                    <TaskCard key={task.id} task={task} />
                                ))
                            )}
                        </div>
                    </div>
                </div>
            )}

            <CreateTaskDialog isOpen={isCreateOpen} onClose={() => { setIsCreateOpen(false); loadTasks(); }} />
        </div>
    );
}
