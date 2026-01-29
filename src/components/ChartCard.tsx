"use client";

import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface ChartCardProps {
    title: string;
    description?: string;
    children: ReactNode;
    className?: string;
    action?: ReactNode;
}

export function ChartCard({ title, description, children, className, action }: ChartCardProps) {
    return (
        <div className={cn("bg-card text-card-foreground p-6 rounded-xl shadow-sm border border-border", className)}>
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h3 className="font-semibold text-lg">{title}</h3>
                    {description && <p className="text-sm text-muted-foreground">{description}</p>}
                </div>
                {action}
            </div>
            <div className="w-full">
                {children}
            </div>
        </div>
    );
}
