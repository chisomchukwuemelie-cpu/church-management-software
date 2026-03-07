"use client";

import { useEffect, useState } from "react";
import { getTenantUsage, getSmsBalance } from "@/app/actions/communications";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { MessageSquare, Wallet, AlertCircle, CheckCircle2, ArrowRight } from "lucide-react";
import Link from "next/link";

export default function CommunicationsHealthWidget() {
    const [usage, setUsage] = useState<any>(null);
    const [balance, setBalance] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        Promise.all([getTenantUsage(), getSmsBalance()]).then(([u, b]) => {
            setUsage(u);
            setBalance(b);
            setLoading(false);
        });
    }, []);

    if (loading) return (
        <div className="h-40 bg-slate-50 animate-pulse rounded-2xl border border-slate-200"></div>
    );

    const percentUsed = usage?.smsLimit > 0 ? (usage.usedSms / usage.smsLimit) * 100 : 0;
    const isLowBalance = (balance?.balance || 0) < 500;

    return (
        <Card className="rounded-2xl border-slate-200 shadow-sm overflow-hidden group hover:border-indigo-300 transition-all">
            <CardHeader className="pb-2">
                <CardTitle className="text-sm font-bold flex items-center justify-between">
                    <span className="flex items-center gap-2">
                        <MessageSquare className="w-4 h-4 text-indigo-500" />
                        Comms & SMS
                    </span>
                    <Badge variant={isLowBalance ? "destructive" : "default"} className="text-[10px] px-1.5 h-4">
                        {isLowBalance ? "Low Credit" : "Healthy"}
                    </Badge>
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-bold text-slate-600">
                        <span>Monthly Usage</span>
                        <span>{usage?.usedSms} / {usage?.smsLimit || '∞'}</span>
                    </div>
                    <Progress value={percentUsed} className="h-1.5 bg-slate-100" indicatorClassName="bg-indigo-500" />
                </div>

                <div className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                    <div className="flex items-center gap-2">
                        <Wallet className="w-3.5 h-3.5 text-slate-400" />
                        <span className="text-xs font-bold text-slate-700">Wallet</span>
                    </div>
                    <span className="text-xs font-black text-slate-900">
                        {balance?.currency || 'NGN'} {(balance?.balance || 0).toLocaleString()}
                    </span>
                </div>

                <Link
                    href="/admin/communications"
                    className="flex items-center justify-center gap-1 text-[10px] font-black text-indigo-600 uppercase tracking-tighter hover:underline"
                >
                    Management Hub <ArrowRight className="w-3 h-3" />
                </Link>
            </CardContent>
        </Card>
    );
}

function Badge({ children, variant = "default", className = "" }: { children: React.ReactNode, variant?: "default" | "destructive", className?: string }) {
    const variants = {
        default: "bg-emerald-100 text-emerald-700 border-emerald-200",
        destructive: "bg-rose-100 text-rose-700 border-rose-200"
    };
    return (
        <span className={`inline-flex items-center border rounded-full font-bold ${variants[variant]} ${className}`}>
            {children}
        </span>
    );
}
