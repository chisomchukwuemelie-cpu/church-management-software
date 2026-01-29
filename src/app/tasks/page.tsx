"use client";

import TaskBoard from "@/components/tasks/TaskBoard";

export default function TasksPage() {
    return (
        <div className="p-6 max-w-7xl mx-auto min-h-screen">
            <div className="mb-8">
                <h1 className="text-3xl font-bold tracking-tight text-slate-900">Task Board</h1>
                <p className="text-slate-500 mt-1">Manage projects, daily to-dos, and team assignments.</p>
            </div>

            <TaskBoard />
        </div>
    );
}
