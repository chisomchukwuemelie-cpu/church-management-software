
import { SmsProvider, SmsResult } from "./types";
import { TwilioProvider } from "./twilio";
import { TermiiProvider } from "./termii";

class MockProvider implements SmsProvider {
    async send(payload: { to: string; message: string }): Promise<SmsResult> {
        console.log("[MOCK SMS] Would send to:", payload.to, "Content:", payload.message);
        return { success: true, messageId: "mock-" + Date.now() };
    }
}

import { prisma } from "@/lib/prisma";

export class SmsClient {
    private providers: SmsProvider[] = [];

    constructor(providers: SmsProvider[]) {
        this.providers = providers;

        // Always have a mock as the ultimate safety if nothing is configured
        if (this.providers.length === 0) {
            console.warn("No valid SMS providers configured. Using Mock.");
            this.providers.push(new MockProvider());
        }
    }

    /**
     * Initializes the SMS client with Tenant-Specific API keys from the database.
     * Falls back to environment variables if no tenant DB settings exist.
     */
    static async getInstance(tenantId: string): Promise<SmsClient> {
        const providers: SmsProvider[] = [];

        // 1. Fetch Tenant Specific Settings
        const settings = await prisma.settings.findUnique({
            where: { tenantId }
        }) as any; // Cast to any to avoid generic Prisma type inference issues

        // 2. Load Termii if active
        if (settings?.termiiApiKey) {
            providers.push(new TermiiProvider(settings.termiiApiKey, settings.termiiSenderId || ""));
        } else if (process.env.TERMII_API_KEY) {
            providers.push(new TermiiProvider());
        }

        // 3. Load Twilio if active
        if (settings?.twilioAccountSid && settings?.twilioAuthToken) {
            providers.push(new TwilioProvider(settings.twilioAccountSid, settings.twilioAuthToken, settings.twilioPhoneNumber || ""));
        } else if (process.env.TWILIO_ACCOUNT_SID) {
            providers.push(new TwilioProvider());
        }

        return new SmsClient(providers);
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
