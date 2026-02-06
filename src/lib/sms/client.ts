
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
    private provider: SmsProvider;

    constructor() {
        const providerType = process.env.SMS_PROVIDER?.toUpperCase();

        if (providerType === "TWILIO") {
            this.provider = new TwilioProvider();
        } else if (providerType === "TERMII") {
            this.provider = new TermiiProvider();
        } else {
            console.warn("No valid SMS_PROVIDER configured (TWILIO/TERMII). Using Mock.");
            this.provider = new MockProvider();
        }
    }

    async send(to: string, message: string): Promise<SmsResult> {
        return this.provider.send({ to, message });
    }
}

export const smsClient = new SmsClient();
