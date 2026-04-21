"use client";

import { Calendar, Clock, MoreHorizontal, Trash2, CheckCircle, ArrowUp } from "lucide-react";
import { format } from "date-fns";
import { useState, useTransition } from "react";
import { deleteTask, updateTask } from "@/app/actions/tasks";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface TaskCardProps {
    task: any;
}

export default function TaskCard({ task }: TaskCardProps) {
    const [isPending, startTransition] = useTransition();

    function handleDelete() {
        if (!confirm("Delete this task?")) return;
        startTransition(async () => {
            const res = await deleteTask(task.id);
            if (res.success) toast.success("Task deleted");
            else toast.error("Failed to delete");
        });
    }

    function toggleStatus() {
        const newStatus = task.status === "PENDING" ? "COMPLETED" : "PENDING";
        startTransition(async () => {
            await updateTask(task.id, { status: newStatus });
        });
    }

    const priorityColor = {
        HIGH: "text-rose-600 bg-rose-50 border-rose-100",
        MEDIUM: "text-amber-600 bg-amber-50 border-amber-100",
        LOW: "text-slate-600 bg-slate-50 border-slate-100",
    }[task.priority as string] || "text-slate-600 bg-slate-50 border-slate-100";

    return (
        <div className={cn(
            "group bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all cursor-move",
            task.status === "COMPLETED" && "opacity-75 bg-slate-50"
        )}>
            <div className="flex justify-between items-start mb-2">
                <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded-full border uppercase tracking-wider", priorityColor)}>
                    {task.priority}
                </span>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={handleDelete} className="p-1 text-slate-400 hover:text-rose-500 rounded"><Trash2 className="w-4 h-4" /></button>
                </div>
            </div>

            <h4 className={cn("font-semibold text-foreground mb-1", task.status === "COMPLETED" && "line-through text-slate-500")}>
                {task.title}
            </h4>

            {task.description && (
                <p className="text-sm text-slate-500 line-clamp-2 mb-3">{task.description}</p>
            )}

            <div className="flex items-center justify-between pt-2 border-t border-slate-50 mt-2">
                <div className="flex items-center gap-2 text-xs text-slate-400">
                    <Calendar className="w-3 h-3" />
                    {task.dueDate ? format(new Date(task.dueDate), "MMM d") : "No date"}
                </div>

                <button
                    onClick={toggleStatus}
                    disabled={isPending}
                    className={cn(
                        "w-6 h-6 rounded-full flex items-center justify-center border transition-colors",
                        task.status === "COMPLETED"
                            ? "bg-emerald-500 border-emerald-500 text-white"
                            : "border-slate-300 hover:border-emerald-500 text-transparent hover:text-emerald-500"
                    )}
                >
                    <CheckCircle className="w-4 h-4" />
                </button>
            </div>
        </div>
    );
}
