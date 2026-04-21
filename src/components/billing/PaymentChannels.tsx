/**
 * PaymentChannels — shows the full payment flow:
 * 1. Church pays Rhema Suite via Paystack (inbound revenue)
 * 2. Rhema Suite pays Termii for SMS credits (outbound provider cost)
 *
 * This component is rendered in the billing dashboard Overview tab.
 */
"use client";

const CHANNELS = [
    {
        direction: "inbound",
        label: "Your Payment to Rhema Suite",
        icon: "💳",
        gateway: "Paystack",
        gatewayIcon: "⚡",
        gatewayColor: "#00c373",
        description: "Churches pay securely via Paystack. On successful charge, SMS units are credited automatically.",
        steps: [
            "Choose Monthly (₦5k) or Annual (₦50k) plan",
            "Paystack secure checkout (card / bank transfer / USSD)",
            "Webhook confirms payment → subscription activated",
            "SMS units deposited to your balance instantly",
        ],
        statusColor: "rgba(0,195,115,0.12)",
        borderColor: "rgba(0,195,115,0.25)",
        accentColor: "#00c373",
    },
    {
        direction: "outbound",
        label: "SMS Provider (Termii)",
        icon: "📡",
        gateway: "Termii",
        gatewayIcon: "🔌",
        gatewayColor: "#a78bfa",
        description: "Rhema Suite pre-funds a Termii account to power your SMS broadcasts. Your unit balance dictates how many messages you can send.",
        steps: [
            "Termii API key configured by Rhema Suite",
            "Each SMS send deducts 1 unit from your balance",
            "Annual plans auto-receive 416 units on the 1st of every month",
            "Monthly plans receive 500 fresh units on each renewal",
        ],
        statusColor: "rgba(167,139,250,0.08)",
        borderColor: "rgba(167,139,250,0.2)",
        accentColor: "#a78bfa",
    },
];

export function PaymentChannels() {
    return (
        <div style={{ display: "grid", gap: "1.25rem", marginTop: "1.5rem" }}>
            <p style={{ color: "rgba(255,255,255,0.35)", fontSize: "0.7rem", textTransform: "uppercase", letterSpacing: "0.1em" }}>
                Payment Channels
            </p>

            {CHANNELS.map((ch) => (
                <div key={ch.label} style={{
                    background: ch.statusColor,
                    border: `1px solid ${ch.borderColor}`,
                    borderRadius: "16px",
                    padding: "1.25rem 1.5rem",
                    display: "grid",
                    gridTemplateColumns: "auto 1fr",
                    gap: "1rem",
                    alignItems: "flex-start",
                }}>
                    {/* Left col */}
                    <div style={{
                        width: "48px", height: "48px", borderRadius: "12px",
                        background: `${ch.accentColor}18`,
                        border: `1px solid ${ch.accentColor}30`,
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontSize: "1.4rem", flexShrink: 0,
                    }}>
                        {ch.icon}
                    </div>

                    {/* Right col */}
                    <div>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "0.35rem", flexWrap: "wrap" }}>
                            <span style={{ color: "#fff", fontWeight: 600, fontSize: "0.92rem" }}>{ch.label}</span>
                            <span style={{
                                padding: "0.15rem 0.6rem", borderRadius: "999px",
                                background: `${ch.accentColor}18`, color: ch.accentColor,
                                border: `1px solid ${ch.accentColor}30`,
                                fontSize: "0.68rem", fontWeight: 700,
                            }}>
                                {ch.gatewayIcon} {ch.gateway}
                            </span>
                        </div>

                        <p style={{ color: "rgba(255,255,255,0.42)", fontSize: "0.8rem", lineHeight: 1.5, marginBottom: "0.75rem" }}>
                            {ch.description}
                        </p>

                        <div style={{ display: "flex", flexDirection: "column", gap: "0.3rem" }}>
                            {ch.steps.map((step, i) => (
                                <div key={i} style={{ display: "flex", gap: "0.5rem", fontSize: "0.78rem", color: "rgba(255,255,255,0.55)" }}>
                                    <span style={{ color: ch.accentColor, fontWeight: 700, flexShrink: 0 }}>{i + 1}.</span>
                                    {step}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}
