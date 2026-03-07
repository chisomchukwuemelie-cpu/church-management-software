"use client";

import { motion } from "framer-motion";
import { TrendingUp, CreditCard } from "lucide-react";

export default function FinancialGoalRing({ currentIncome, targetIncome }: { currentIncome: number, targetIncome: number }) {
    const percentage = Math.min(Math.round((currentIncome / targetIncome) * 100), 100);
    const radius = 80;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (percentage / 100) * circumference;

    return (
        <div className="relative flex flex-col items-center">
            <div className="relative w-48 h-48">
                {/* Background Ring */}
                <svg className="w-full h-full transform -rotate-90">
                    <circle
                        cx="96"
                        cy="96"
                        r={radius}
                        stroke="currentColor"
                        strokeWidth="12"
                        fill="transparent"
                        className="text-white/5"
                    />
                    {/* Progress Ring */}
                    <motion.circle
                        initial={{ strokeDashoffset: circumference }}
                        animate={{ strokeDashoffset: offset }}
                        transition={{ duration: 1.5, ease: "easeOut" }}
                        cx="96"
                        cy="96"
                        r={radius}
                        stroke="currentColor"
                        strokeWidth="12"
                        fill="transparent"
                        strokeDasharray={circumference}
                        className="text-indigo-500 drop-shadow-[0_0_12px_rgba(99,102,241,0.5)]"
                        strokeLinecap="round"
                    />
                </svg>

                {/* Inner Content */}
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <p className="text-4xl font-black text-white italic tracking-tighter leading-none">{percentage}%</p>
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mt-1">Goal Reached</p>
                </div>
            </div>

            <div className="mt-8 text-center space-y-1">
                <div className="flex items-center justify-center gap-2 text-indigo-400 mb-2">
                    <TrendingUp className="w-4 h-4" />
                    <span className="text-[10px] font-black uppercase tracking-[0.2em]">Stewardship Growth</span>
                </div>
                <p className="text-2xl font-black text-white italic uppercase tracking-tighter">
                    ${currentIncome.toLocaleString()} / <span className="text-slate-500 text-lg">${targetIncome.toLocaleString()}</span>
                </p>
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Monthly Target Fulfillment</p>
            </div>
        </div>
    );
}
