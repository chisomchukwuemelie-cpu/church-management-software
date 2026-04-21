"use client";

import { useState, useEffect } from "react";
import { Smartphone, X, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export function PwaInstallBanner() {
    const [isVisible, setIsVisible] = useState(false);
    const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

    useEffect(() => {
        // Check if the app is already in standalone mode
        const isStandalone = window.matchMedia('(display-mode: standalone)').matches
            || (window.navigator as any).standalone
            || document.referrer.includes('android-app://');

        // Check if user has dismissed it before in this session
        const isDismissed = sessionStorage.getItem("pwa-banner-dismissed");

        if (!isStandalone && !isDismissed) {
            // Show banner after a short delay for better UX
            const timer = setTimeout(() => setIsVisible(true), 3000);
            return () => clearTimeout(timer);
        }

    }, []);

    useEffect(() => {
        const handleBeforeInstallPrompt = (e: any) => {
            e.preventDefault();
            setDeferredPrompt(e);
        };
        window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
        return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    }, []);

    const handleDismiss = () => {
        setIsVisible(false);
        sessionStorage.setItem("pwa-banner-dismissed", "true");
    };

    if (!isVisible) return null;

    return (
        <div className="fixed bottom-0 left-0 right-0 p-4 pb-28 md:p-6 md:pb-6 md:left-auto md:w-[400px] z-[60] animate-in slide-in-from-bottom-8 duration-500 pointer-events-none">
            <div className="bg-card/95 backdrop-blur-xl border border-border rounded-2xl shadow-2xl p-5 relative overflow-hidden group pointer-events-auto">
                {/* Background Glow */}
                <div className="absolute -top-10 -right-10 w-32 h-32 bg-primary/5 rounded-full blur-3xl transition-all text-primary-foreground" />

                <button
                    onClick={handleDismiss}
                    className="absolute top-3 right-3 p-1 hover:bg-accent rounded-lg transition-colors text-muted-foreground hover:text-foreground"
                >
                    <X className="w-4 h-4" />
                </button>

                <div className="flex gap-4 relative z-10">
                    <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center shrink-0 shadow-lg shadow-primary/20 text-primary-foreground">
                        <Smartphone className="w-6 h-6 text-primary-foreground" />
                    </div>

                    <div className="flex-1">
                        <h4 className="text-sm font-black text-foreground uppercase tracking-tight mb-1">Install Rhema Suite App</h4>
                        <p className="text-[11px] text-muted-foreground font-medium leading-relaxed mb-4">
                            Add Rhema Suite to your home screen for a faster, native experience and easy access.
                        </p>

                        <div className="flex items-center gap-3">
                            <Button
                                size="sm"
                                className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-[10px] uppercase tracking-widest px-4 h-8"
                                onClick={() => {
                                    if (deferredPrompt) {
                                        deferredPrompt.prompt();
                                        deferredPrompt.userChoice.then((choiceResult: any) => {
                                            setDeferredPrompt(null);
                                        });
                                    } else {
                                        toast("App Installation", {
                                            description: "Your browser doesn't automatically support installation here. You can manually 'Add to Home Screen' from your browser menu.",
                                            duration: 5000,
                                        });
                                    }
                                }}
                            >
                                <Download className="w-3 h-3 mr-2" />
                                Install Now
                            </Button>
                            <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">
                                Works on iOS & Android
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
