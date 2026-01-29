import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatsCardProps {
    label: string;
    value: string | number;
    icon: LucideIcon;
    trend?: string;
    trendUp?: boolean;
    description?: string;
    className?: string;
}

export function StatsCard({ label, value, icon: Icon, trend, trendUp, description, className }: StatsCardProps) {
    return (
        <div className={cn("bg-card text-card-foreground p-6 rounded-xl shadow-sm border border-border transition-all hover:shadow-md", className)}>
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-sm font-medium text-muted-foreground">{label}</p>
                    <h3 className="text-2xl font-bold mt-2 tracking-tight">{value}</h3>
                </div>
                <div className={cn("p-3 rounded-xl bg-primary/10 text-primary")}>
                    <Icon className="h-5 w-5" />
                </div>
            </div>
            {(trend || description) && (
                <div className="mt-4 flex items-center text-xs">
                    {trend && (
                        <span className={cn("font-medium px-2 py-0.5 rounded-full mr-2",
                            trendUp ? "text-emerald-700 bg-emerald-50 dark:bg-emerald-900/20 dark:text-emerald-400" : "text-rose-700 bg-rose-50 dark:bg-rose-900/20 dark:text-rose-400"
                        )}>
                            {trend}
                        </span>
                    )}
                    {description && <span className="text-muted-foreground">{description}</span>}
                </div>
            )}
        </div>
    );
}
