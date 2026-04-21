"use client";

import { useState } from "react";
import { initiateUpgrade } from "@/app/actions/billing";

interface Plan {
    id: string;
    name: string;
    slug: string;
    price: any;
    billingCycle: string;
    smsUnits: number;
    memberLimit: number;
    features: string | null;
    isFeatured: boolean;
}

interface PricingTableProps {
    plans: Plan[];
    currentPlanSlug?: string;
}

export function PricingTable({ plans, currentPlanSlug }: PricingTableProps) {
    const [loading, setLoading] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    const handleUpgrade = async (slug: string) => {
        if (slug === "TRIAL") return;
        setLoading(slug);
        setError(null);

        try {
            const result = await initiateUpgrade(slug);
            if ("url" in result && result.url) {
                window.location.href = result.url;
                return; // navigating away
            }
            if ("error" in result) {
                setError(result.error ?? "Something went wrong");
            }
        } catch {
            setError("Failed to start payment");
        } finally {
            setLoading(null);
        }
    };

    return (
        <div style={{ display: "grid", gap: "1.5rem", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))" }}>
            {plans.map((plan) => {
                const isCurrent = currentPlanSlug === plan.slug;
                const features: string[] = plan.features ? JSON.parse(plan.features) : [];
                const priceNum = Number(plan.price);
                const isFree = priceNum === 0;
                const isAnnual = plan.billingCycle === "ANNUAL";

                return (
                    <div
                        key={plan.id}
                        style={{
                            background: plan.isFeatured
                                ? "linear-gradient(160deg, rgba(124,58,237,0.18) 0%, rgba(109,40,217,0.08) 100%)"
                                : "rgba(255,255,255,0.025)",
                            border: `1px solid ${isCurrent ? "rgba(52,211,153,0.4)" : plan.isFeatured ? "rgba(167,139,250,0.35)" : "rgba(255,255,255,0.08)"}`,
                            borderRadius: "20px",
                            padding: "1.75rem",
                            position: "relative",
                            transform: plan.isFeatured ? "translateY(-8px)" : "none",
                            boxShadow: plan.isFeatured ? "0 20px 60px rgba(124,58,237,0.2)" : "0 2px 16px rgba(0,0,0,0.15)",
                        }}
                    >
                        {plan.isFeatured && !isCurrent && (
                            <div style={{
                                position: "absolute", top: "-12px", left: "50%", transform: "translateX(-50%)",
                                background: "linear-gradient(135deg, #7c3aed, #a78bfa)",
                                borderRadius: "999px", padding: "0.25rem 1rem",
                                fontSize: "0.7rem", fontWeight: 700, color: "#fff", letterSpacing: "0.06em",
                                whiteSpace: "nowrap", boxShadow: "0 4px 16px rgba(124,58,237,0.4)"
                            }}>
                                ⭐ BEST VALUE
                            </div>
                        )}
                        {isCurrent && (
                            <div style={{
                                position: "absolute", top: "1rem", right: "1rem",
                                background: "rgba(52,211,153,0.12)", border: "1px solid rgba(52,211,153,0.3)",
                                borderRadius: "999px", padding: "0.2rem 0.7rem",
                                fontSize: "0.7rem", fontWeight: 600, color: "#34d399"
                            }}>
                                ✓ Current
                            </div>
                        )}

                        <p style={{ color: "rgba(255,255,255,0.35)", fontSize: "0.7rem", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "0.4rem" }}>
                            {plan.billingCycle === "TRIAL" ? "30-Day Free Trial" : `${plan.billingCycle.charAt(0)}${plan.billingCycle.slice(1).toLowerCase()} Plan`}
                        </p>
                        <h3 style={{ color: "#fff", fontSize: "1.35rem", fontWeight: 700, marginBottom: "0.4rem" }}>{plan.name}</h3>

                        <div style={{ marginBottom: "1rem" }}>
                            <span style={{ color: "#fff", fontSize: "2.2rem", fontWeight: 800 }}>
                                {isFree ? "Free" : `₦${(priceNum / 1000).toFixed(0)}k`}
                            </span>
                            {!isFree && (
                                <span style={{ color: "rgba(255,255,255,0.3)", fontSize: "0.875rem" }}>
                                    /{isAnnual ? "year" : "month"}
                                </span>
                            )}
                            {isAnnual && (
                                <p style={{ color: "#a78bfa", fontSize: "0.75rem", fontWeight: 600, marginTop: "0.2rem" }}>
                                    ≈ ₦12.5k/month · Save 2 months
                                </p>
                            )}
                        </div>

                        <ul style={{ listStyle: "none", padding: 0, margin: "0 0 1.5rem", display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                            {features.map((feat, i) => (
                                <li key={i} style={{ display: "flex", gap: "0.6rem", color: "rgba(255,255,255,0.65)", fontSize: "0.82rem", lineHeight: 1.4 }}>
                                    <span style={{ color: "#34d399", flexShrink: 0 }}>✓</span> {feat}
                                </li>
                            ))}
                        </ul>

                        <button
                            onClick={() => !isCurrent && handleUpgrade(plan.slug)}
                            disabled={isCurrent || loading !== null || plan.slug === "TRIAL"}
                            style={{
                                width: "100%", padding: "0.8rem", borderRadius: "12px", border: "none",
                                cursor: isCurrent || plan.slug === "TRIAL" ? "default" : "pointer",
                                fontWeight: 700, fontSize: "0.9rem", transition: "opacity 0.2s",
                                opacity: loading && loading !== plan.slug ? 0.5 : 1,
                                background: isCurrent
                                    ? "rgba(52,211,153,0.1)"
                                    : plan.isFeatured
                                        ? "linear-gradient(135deg, #7c3aed, #6d28d9)"
                                        : "rgba(255,255,255,0.08)",
                                color: isCurrent ? "#34d399" : "#fff",
                                boxShadow: plan.isFeatured && !isCurrent ? "0 4px 20px rgba(124,58,237,0.35)" : "none",
                            }}
                        >
                            {loading === plan.slug
                                ? "Opening Paystack..."
                                : isCurrent
                                    ? "✓ Current Plan"
                                    : plan.slug === "TRIAL"
                                        ? "Trial Only"
                                        : `Choose ${plan.name}`}
                        </button>

                        {error && (
                            <p style={{ color: "#f87171", fontSize: "0.78rem", marginTop: "0.5rem", textAlign: "center" }}>
                                {error}
                            </p>
                        )}
                    </div>
                );
            })}
        </div>
    );
}
