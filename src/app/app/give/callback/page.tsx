"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { verifyDonation } from "@/app/actions/payments";
import { CheckCircle, XCircle, Loader2, ArrowRight, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { toast } from "sonner";

export default function GiveCallbackPage() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
    const [message, setMessage] = useState("Verifying your donation...");

    const reference = searchParams.get("reference") || searchParams.get("transaction_id") || searchParams.get("trpref");
    const gateway = searchParams.get("gateway")?.toUpperCase() as any;

    useEffect(() => {
        if (!reference || !gateway) {
            setStatus("error");
            setMessage("Invalid payment reference or gateway.");
            return;
        }

        async function verify() {
            try {
                if (!reference) throw new Error("Missing transaction reference");
                const result = await verifyDonation(reference, gateway);
                if (result.success) {
                    setStatus("success");
                    setMessage("Thank you for your generous gift!");
                } else {
                    setStatus("error");
                    setMessage(result.error || "Verification failed. Please contact support.");
                }
            } catch (error) {
                console.error("Verification error:", error);
                setStatus("error");
                setMessage("An unexpected error occurred during verification.");
            }
        }

        verify();
    }, [reference, gateway]);

    return (
        <div className="min-h-screen bg-[#0f172a] flex items-center justify-center p-6">
            <div className="max-w-md w-full bg-slate-900/50 border border-slate-800 rounded-3xl p-8 text-center space-y-6 animate-in fade-in zoom-in-95 duration-500">
                {status === "loading" && (
                    <div className="space-y-4">
                        <div className="flex justify-center">
                            <Loader2 className="w-16 h-16 text-primary animate-spin" />
                        </div>
                        <h1 className="text-2xl font-bold text-white">Security Check</h1>
                        <p className="text-slate-400">{message}</p>
                    </div>
                )}

                {status === "success" && (
                    <div className="space-y-6">
                        <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto text-white">
                            <CheckCircle className="w-12 h-12 text-emerald-500" />
                        </div>
                        <div className="space-y-2">
                            <h1 className="text-3xl font-black text-white">Giving Confirmed!</h1>
                            <p className="text-slate-400 leading-relaxed">
                                {message} Your support helps us continue our mission.
                            </p>
                        </div>
                        <div className="pt-4 space-y-3">
                            <Link href="/app/give">
                                <Button className="w-full bg-primary hover:bg-primary/90 h-12 font-bold rounded-xl text-primary-foreground">
                                    View Giving History
                                    <ArrowRight className="w-4 h-4 ml-2" />
                                </Button>
                            </Link>
                            <Link href="/app">
                                <Button variant="ghost" className="w-full text-slate-400 hover:text-white hover:bg-slate-800">
                                    Back to Home
                                </Button>
                            </Link>
                        </div>
                    </div>
                )}

                {status === "error" && (
                    <div className="space-y-6">
                        <div className="w-20 h-20 bg-rose-500/20 rounded-full flex items-center justify-center mx-auto text-white">
                            <XCircle className="w-12 h-12 text-rose-500" />
                        </div>
                        <div className="space-y-2">
                            <h1 className="text-2xl font-bold text-white">Verification Issue</h1>
                            <p className="text-slate-400">{message}</p>
                        </div>
                        <div className="pt-4">
                            <Link href="/app/give">
                                <Button variant="outline" className="w-full border-slate-700 text-slate-300 hover:bg-slate-800 rounded-xl h-12">
                                    Try Again
                                </Button>
                            </Link>
                        </div>
                    </div>
                )}

                <div className="pt-8 border-t border-slate-800/50 flex items-center justify-center gap-2 text-[10px] text-slate-600 font-bold uppercase tracking-widest">
                    <Heart className="w-3 h-3 text-rose-500/50" />
                    Dominion City Member Hub
                </div>
            </div>
        </div>
    );
}
