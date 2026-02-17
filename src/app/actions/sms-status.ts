
"use server";

export async function getSmsProviderStatus() {
    const primary = process.env.SMS_PROVIDER?.toUpperCase() || "MOCK";
    const hasTermii = !!process.env.TERMII_API_KEY;
    const hasTwilio = !!process.env.TWILIO_ACCOUNT_SID && !!process.env.TWILIO_AUTH_TOKEN;

    const providers = [];

    if (primary === "TERMII") {
        providers.push({ name: "Termii", status: hasTermii ? "ACTIVE" : "CONFIG_REQUIRED", isPrimary: true });
        providers.push({ name: "Twilio", status: hasTwilio ? "READY (FALLBACK)" : "NOT_CONFIGURED", isPrimary: false });
    } else if (primary === "TWILIO") {
        providers.push({ name: "Twilio", status: hasTwilio ? "ACTIVE" : "CONFIG_REQUIRED", isPrimary: true });
        providers.push({ name: "Termii", status: hasTermii ? "READY (FALLBACK)" : "NOT_CONFIGURED", isPrimary: false });
    } else {
        providers.push({ name: "Mock", status: "ACTIVE", isPrimary: true });
    }

    return providers;
}
