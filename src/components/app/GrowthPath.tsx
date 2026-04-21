"use client";

import { motion } from "framer-motion";
import { CheckCircle2, Circle, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface Milestone {
    id: string;
    label: string;
    description: string;
    status: "completed" | "current" | "upcoming";
}

interface GrowthPathProps {
    milestones: Milestone[];
}

export function GrowthPath({ milestones }: GrowthPathProps) {
    const completedCount = milestones.filter(m => m.status === "completed").length;
    const level = completedCount + 1;

    return (
        <div className="px-6 py-4">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-xs font-black text-slate-500 uppercase tracking-[0.2em]">The Growth Path</h3>
                <span className="text-[10px] font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full">Level {level}</span>
            </div>

            <div className="relative flex justify-between items-start pt-2 pb-6">
                {/* Connecting Line */}
                <div className="absolute top-6 left-0 w-full h-0.5 bg-slate-800 z-0" />

                {milestones.map((milestone, idx) => (
                    <div key={milestone.id} className="relative z-10 flex flex-col items-center flex-1">
                        <motion.div
                            initial={false}
                            animate={{
                                scale: milestone.status === "current" ? 1.2 : 1,
                                backgroundColor: milestone.status === "completed" ? "#4f46e5" : milestone.status === "current" ? "#4f46e5" : "#0f172a"
                            }}
                            className={cn(
                                "w-8 h-8 rounded-full flex items-center justify-center border-2 transition-colors",
                                milestone.status === "completed" ? "border-primary" : milestone.status === "current" ? "border-white shadow-[0_0_15px_rgba(79,70,229,0.5)]" : "border-slate-800"
                            )}
                        >
                            {milestone.status === "completed" ? (
                                <CheckCircle2 className="w-4 h-4 text-white" />
                            ) : (
                                <div className={cn(
                                    "w-2 h-2 rounded-full",
                                    milestone.status === "current" ? "bg-white animate-pulse" : "bg-slate-700"
                                )} />
                            )}
                        </motion.div>
                        <span className={cn(
                            "text-[10px] mt-3 font-bold text-center px-1 leading-tight",
                            milestone.status === "upcoming" ? "text-slate-500" : "text-slate-200"
                        )}>
                            {milestone.label}
                        </span>
                    </div>
                ))}
            </div>

            {/* Current Step Recommendation */}
            {milestones.find(m => m.status === "current") && (() => {
                const current = milestones.find(m => m.status === "current")!;
                return (
                    <div className="bg-primary/10 border border-primary/20 rounded-2xl p-4 flex items-center justify-between group cursor-pointer hover:bg-primary/90/15 transition-colors text-primary-foreground">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-indigo-900/40 text-primary-foreground">
                                <Zap className="w-5 h-5 text-white" />
                            </div>
                            <div>
                                <p className="text-[10px] font-bold text-primary uppercase tracking-wider">Recommended Next</p>
                                <h4 className="text-white font-bold text-sm">{current.label}</h4>
                                <p className="text-[10px] text-slate-400 font-medium">{current.description}</p>
                            </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-primary group-hover:translate-x-1 transition-transform" />
                    </div>
                );
            })()}
        </div>
    );
}

const Zap = ({ className }: { className?: string }) => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
    >
        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
);
