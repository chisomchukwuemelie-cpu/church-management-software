
import { SmsProvider, SmsResult } from "./types";
import { TwilioProvider } from "./twilio";
import { TermiiProvider } from "./termii";

class MockProvider implements SmsProvider {
    async send(payload: { to: string; message: string }): Promise<SmsResult> {
        console.log("[MOCK SMS] Would send to:", payload.to, "Content:", payload.message);
        return { success: true, messageId: "mock-" + Date.now() };
    }
}

export class SmsClient {
    private providers: SmsProvider[] = [];

    constructor() {
        const primary = process.env.SMS_PROVIDER?.toUpperCase();

        // Initialize based on preferred order or configuration
        if (primary === "TERMII") {
            this.providers.push(new TermiiProvider());
        } else if (primary === "TWILIO") {
            this.providers.push(new TwilioProvider());
        }

        // Add fallback if primary is not the other one
        if (primary === "TERMII" && process.env.TWILIO_ACCOUNT_SID) {
            this.providers.push(new TwilioProvider());
        } else if (primary === "TWILIO" && process.env.TERMII_API_KEY) {
            this.providers.push(new TermiiProvider());
        }

        // Always have a mock as the ultimate safety if nothing is configured
        if (this.providers.length === 0) {
            console.warn("No valid SMS providers configured. Using Mock.");
            this.providers.push(new MockProvider());
        }
    }

    async send(to: string, message: string): Promise<SmsResult> {
        let lastError: any;

        for (const provider of this.providers) {
            try {
                const result = await provider.send({ to, message });
                if (result.success) return result;
                lastError = "Provider returned failure";
            } catch (error) {
                lastError = error;
                console.error(`SMS Provider Failure:`, error);
            }
        }

        return { success: false, error: lastError?.toString() || "All providers failed" };
    }
}

export const smsClient = new SmsClient();
