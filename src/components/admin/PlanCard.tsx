"use client";

import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface PlanCardProps {
    name: string;
    price: number;
    interval: string;
    features: string[];
    isCurrent?: boolean;
    isPopular?: boolean;
    onSelect: () => void;
    loading?: boolean;
}

export function PlanCard({
    name,
    price,
    interval,
    features,
    isCurrent,
    isPopular,
    onSelect,
    loading
}: PlanCardProps) {
    return (
        <Card className={cn(
            "relative flex flex-col transition-all duration-300 hover:shadow-xl border-2",
            isPopular ? "border-indigo-500 scale-105 shadow-lg z-10" : "border-transparent",
            isCurrent && "bg-slate-50/50"
        )}>
            {isPopular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-indigo-500 text-white px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                    Most Popular
                </div>
            )}
            <CardHeader>
                <CardTitle className="flex flex-col gap-1">
                    <span className="text-sm font-medium text-slate-500 uppercase tracking-widest">{name}</span>
                    <div className="flex items-baseline gap-1">
                        <span className="text-4xl font-bold">${price}</span>
                        <span className="text-slate-500 text-sm">/{interval}</span>
                    </div>
                </CardTitle>
            </CardHeader>
            <CardContent className="flex-1">
                <ul className="space-y-3">
                    {features.map((feature, i) => (
                        <li key={i} className="flex items-start gap-3 text-sm text-slate-600">
                            <Check className="h-4 w-4 text-emerald-500 mt-0.5 shrink-0" />
                            <span>{feature}</span>
                        </li>
                    ))}
                </ul>
            </CardContent>
            <CardFooter>
                <Button
                    onClick={onSelect}
                    disabled={isCurrent || loading}
                    className={cn(
                        "w-full rounded-xl py-6 font-semibold transition-all",
                        isCurrent
                            ? "bg-slate-200 text-slate-600 hover:bg-slate-200 cursor-default"
                            : isPopular
                                ? "bg-indigo-600 hover:bg-indigo-700 shadow-md hover:shadow-indigo-200"
                                : "bg-white border-2 border-slate-200 text-slate-900 hover:bg-slate-50"
                    )}
                >
                    {isCurrent ? "Current Plan" : `Upgrade to ${name}`}
                </Button>
            </CardFooter>
        </Card>
    );
}
