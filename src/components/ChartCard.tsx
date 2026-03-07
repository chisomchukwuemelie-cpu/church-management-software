"use client";

import { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Download } from "lucide-react";

interface ChartCardProps {
    title: string;
    description?: string;
    children: ReactNode;
    className?: string;
    action?: ReactNode;
    onDownload?: () => void;
}

export function ChartCard({ title, description, children, className, action, onDownload }: ChartCardProps) {
    return (
        <div
            className={cn("bg-card text-card-foreground p-6 rounded-xl shadow-sm border border-border group/card transition-all", className)}
            role="region"
            aria-label={title}
        >
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h3 className="font-semibold text-lg">{title}</h3>
                    {description && <p className="text-sm text-muted-foreground">{description}</p>}
                </div>
                <div className="flex items-center gap-2">
                    {onDownload && (
                        <button
                            onClick={onDownload}
                            className="p-2 hover:bg-muted rounded-lg transition-colors text-muted-foreground hover:text-foreground"
                            title="Download CSV"
                        >
                            <Download className="w-4 h-4" />
                        </button>
                    )}
                    {action}
                </div>
            </div>
            <div className="w-full">
                {children}
            </div>
        </div>
    );
}
