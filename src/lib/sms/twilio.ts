
import { SmsProvider, SmsPayload, SmsResult } from "./types";
import twilio from "twilio";

export class TwilioProvider implements SmsProvider {
    private client;
    private fromNumber: string;

    constructor() {
        // We will initialize this only when creating the instance
        // This prevents startup errors if keys are missing
        const accountSid = process.env.TWILIO_ACCOUNT_SID;
        const authToken = process.env.TWILIO_AUTH_TOKEN;
        this.fromNumber = process.env.TWILIO_PHONE_NUMBER || "";

        if (accountSid && authToken) {
            this.client = twilio(accountSid, authToken);
        }
    }

    async send(payload: SmsPayload): Promise<SmsResult> {
        if (!this.client) {
            return { success: false, error: "Twilio credentials not configured" };
        }

        try {
            const recipients = Array.isArray(payload.to) ? payload.to : [payload.to];

            // Twilio requires individual calls for multiple recipients unless using Messaging Service
            const results = await Promise.all(recipients.map(to =>
                this.client!.messages.create({
                    body: payload.message,
                    from: this.fromNumber,
                    to
                })
            ));

            return {
                success: true,
                messageId: results[0]?.sid
            };
        } catch (error: any) {
            console.error("Twilio Error:", error);
            return {
                success: false,
                error: error.message || "Unknown Twilio error"
            };
        }
    }
}
