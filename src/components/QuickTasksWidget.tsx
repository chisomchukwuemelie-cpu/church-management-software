
"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Task {
    id: string;
    title: string;
    description: string;
    status: string;
    priority: string;
}

export function QuickTasksWidget() {
    const [tasks, setTasks] = useState<Task[]>([]);

    useEffect(() => {
        fetch('/api/tasks')
            .then(res => res.json())
            .then((data: Task[]) => {
                // Filter for pending and take top 4
                const pending = data.filter((t) => t.status === 'PENDING').slice(0, 4);
                setTasks(pending);
            })
            .catch(err => console.error(err));
    }, []);

    return (
        <div className="bg-card text-card-foreground p-6 rounded-xl shadow-sm border border-border">
            <div className="flex justify-between items-center mb-4">
                <h3 className="font-semibold text-lg flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-violet-500" />
                    Pending Tasks
                </h3>
                <Link href="/tasks" className="text-xs text-violet-500 hover:text-violet-600 font-medium flex items-center gap-1">
                    View All <ArrowRight size={12} />
                </Link>
            </div>

            <div className="space-y-3">
                {tasks.length > 0 ? tasks.map((task) => (
                    <div key={task.id} className="group flex gap-3 p-3 hover:bg-muted/50 rounded-xl transition-all border border-transparent hover:border-border cursor-default">
                        <div className={cn(
                            "w-1 self-stretch rounded-full",
                            task.priority === 'HIGH' ? "bg-red-500" :
                                task.priority === 'MEDIUM' ? "bg-orange-500" : "bg-blue-500"
                        )} />
                        <div className="flex-1 min-w-0">
                            <h4 className="font-medium text-sm text-foreground truncate">{task.title}</h4>
                            <p className="text-xs text-muted-foreground mt-0.5 truncate">{task.description || "No details"}</p>
                        </div>
                    </div>
                )) : (
                    <p className="text-sm text-muted-foreground text-center py-4">No pending tasks. Great job!</p>
                )}
            </div>

            <Link href="/tasks">
                <button className="w-full mt-5 py-2.5 text-sm font-medium text-muted-foreground hover:text-primary hover:bg-primary/5 rounded-lg transition-colors border border-dashed border-border hover:border-primary/30">
                    Add New Task
                </button>
            </Link>
        </div>
    );
}
