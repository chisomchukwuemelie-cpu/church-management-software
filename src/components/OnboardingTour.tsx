"use client";

import { useState, useEffect } from "react";
import { X, ChevronRight, Check } from "lucide-react";
import { cn } from "@/lib/utils";

const STEPS = [
    {
        title: "Welcome to Member Hub",
        description: "Your spiritual home, right in your pocket. Connect, grow, and engage with your church family everyday.",
        targetId: "body" // General center modal
    },
    {
        title: "Stay Connected",
        description: "Access the Community tab to chat, find groups, and see who's online.",
        targetId: "nav-connect"
    },
    {
        title: "Give & Support",
        description: "Tithes, offerings, and donations made simple and secure.",
        targetId: "nav-give"
    },
    {
        title: "Your Profile",
        description: "Update your info and checking in. Leaders can also switch to Admin view here.",
        targetId: "nav-profile"
    }
];

export function OnboardingTour() {
    const [isOpen, setIsOpen] = useState(false);
    const [currentStep, setCurrentStep] = useState(0);

    useEffect(() => {
        const hasSeenTour = localStorage.getItem("church_cms_tour_v1");
        if (!hasSeenTour) {
            // Small delay to let page load
            const timer = setTimeout(() => setIsOpen(true), 1500);
            return () => clearTimeout(timer);
        }
    }, []);

    const handleNext = () => {
        if (currentStep < STEPS.length - 1) {
            setCurrentStep(c => c + 1);
        } else {
            handleClose();
        }
    };

    const handleClose = () => {
        setIsOpen(false);
        localStorage.setItem("church_cms_tour_v1", "true");
    };

    if (!isOpen) return null;

    const step = STEPS[currentStep];
    const isLast = currentStep === STEPS.length - 1;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="bg-[#1e293b] border border-primary/30 w-[90%] max-w-sm rounded-3xl p-6 shadow-2xl relative overflow-hidden">
                {/* Background Glow */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl -mr-10 -mt-10 text-primary-foreground" />

                {/* Progress Indicators */}
                <div className="flex gap-1 mb-6">
                    {STEPS.map((_, i) => (
                        <div key={i} className={cn("h-1 rounded-full flex-1 transition-all", i <= currentStep ? "bg-primary" : "bg-slate-700")} />
                    ))}
                </div>

                {/* Content */}
                <div className="relative z-10 space-y-4">
                    <h3 className="text-xl font-bold text-white tracking-tight">{step.title}</h3>
                    <p className="text-slate-400 leading-relaxed text-sm">{step.description}</p>
                </div>

                {/* Actions */}
                <div className="mt-8 flex items-center justify-between">
                    <button onClick={handleClose} className="text-xs font-bold text-slate-500 hover:text-white transition-colors uppercase tracking-wider">
                        Skip
                    </button>
                    <button
                        onClick={handleNext}
                        className="bg-primary hover:bg-primary/90 text-primary-foreground px-5 py-3 rounded-xl font-bold text-sm flex items-center gap-2 shadow-lg shadow-indigo-500/20 active:scale-95 transition-all"
                    >
                        {isLast ? "Get Started" : "Next"}
                        {isLast ? <Check className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                    </button>
                </div>
            </div>
        </div>
    );
}
