"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { verifyPayment } from "@/app/actions/subscription";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

function CallbackContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
    const [message, setMessage] = useState("Verifying your payment...");

    useEffect(() => {
        const reference = searchParams.get("session_id") || searchParams.get("reference") || searchParams.get("transaction_id");
        const gateway = (searchParams.get("gateway") || "STRIPE").toUpperCase() as any;

        if (!reference) {
            setStatus("error");
            setMessage("No payment reference found.");
            return;
        }

        async function verify() {
            try {
                const res = await verifyPayment(reference as string, gateway);
                if (res.success) {
                    setStatus("success");
                    setMessage("Subscription activated successfully!");
                    toast.success("Welcome to your new plan!");
                    setTimeout(() => router.push("/admin/settings/billing"), 3000);
                } else {
                    setStatus("error");
                    setMessage(res.error || "Payment verification failed.");
                }
            } catch (error) {
                setStatus("error");
                setMessage("An unexpected error occurred.");
            }
        }

        verify();
    }, [searchParams, router]);

    return (
        <div className="min-h-[60vh] flex items-center justify-center p-4">
            <Card className="max-w-md w-full border-none shadow-2xl overflow-hidden">
                <div className="h-2 bg-gradient-to-r from-indigo-500 to-purple-500" />
                <CardHeader className="text-center pb-2">
                    <CardTitle className="text-2xl font-bold">Payment Status</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col items-center gap-6 py-8 text-center">
                    {status === "loading" && (
                        <>
                            <Loader2 className="h-16 w-16 text-indigo-500 animate-spin" />
                            <p className="text-slate-500 font-medium">{message}</p>
                        </>
                    )}

                    {status === "success" && (
                        <>
                            <div className="bg-emerald-50 p-4 rounded-full">
                                <CheckCircle2 className="h-16 w-16 text-emerald-500" />
                            </div>
                            <div className="space-y-2">
                                <p className="text-xl font-bold text-slate-900">{message}</p>
                                <p className="text-slate-500 text-sm">You are being redirected to your billing dashboard...</p>
                            </div>
                        </>
                    )}

                    {status === "error" && (
                        <>
                            <div className="bg-red-50 p-4 rounded-full">
                                <XCircle className="h-16 w-16 text-red-500" />
                            </div>
                            <div className="space-y-4 w-full">
                                <p className="text-xl font-bold text-slate-900">{message}</p>
                                <Button
                                    onClick={() => router.push("/admin/settings/billing")}
                                    variant="outline"
                                    className="w-full"
                                >
                                    Return to Billing
                                </Button>
                            </div>
                        </>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}

export default function PaymentCallbackPage() {
    return (
        <Suspense fallback={
            <div className="min-h-[60vh] flex items-center justify-center">
                <Loader2 className="h-12 w-12 text-slate-300 animate-spin" />
            </div>
        }>
            <CallbackContent />
        </Suspense>
    );
}
