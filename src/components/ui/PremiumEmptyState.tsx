import { ReactNode } from "react";
import { Plus } from "lucide-react";

interface PremiumEmptyStateProps {
    title: string;
    description: string;
    icon: ReactNode;
    actionLabel: string;
    onAction: () => void;
}

export function PremiumEmptyState({ title, description, icon, actionLabel, onAction }: PremiumEmptyStateProps) {
    return (
        <div className="flex flex-col items-center justify-center p-12 text-center bg-white dark:bg-[#060c23] border border-slate-200 dark:border-white/5 rounded-3xl shadow-sm my-8 animate-in fade-in zoom-in-95 duration-500">
            <div className="w-20 h-20 bg-slate-50 dark:bg-slate-800/50 rounded-2xl flex items-center justify-center mb-6 shadow-inner text-primary">
                {icon}
            </div>
            <h3 className="text-2xl font-bold text-foreground mb-3 tracking-tight">{title}</h3>
            <p className="text-slate-500 dark:text-slate-400 max-w-sm mx-auto mb-8 leading-relaxed">
                {description}
            </p>
            <button
                onClick={onAction}
                className="px-6 py-3 bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-xl shadow-lg shadow-primary/25 transition-all active:scale-95 flex items-center gap-2 group"
            >
                <Plus className="w-5 h-5 transition-transform group-hover:rotate-90" />
                {actionLabel}
            </button>
        </div>
    );
}
