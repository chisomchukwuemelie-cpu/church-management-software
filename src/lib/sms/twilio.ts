
import { SmsProvider, SmsPayload, SmsResult } from "./types";

export class TwilioProvider implements SmsProvider {
    private accountSid: string;
    private authToken: string;
    private fromNumber: string;

    constructor(accountSid?: string, authToken?: string, fromNumber?: string) {
        this.accountSid = accountSid || process.env.TWILIO_ACCOUNT_SID || "";
        this.authToken = authToken || process.env.TWILIO_AUTH_TOKEN || "";
        this.fromNumber = fromNumber || process.env.TWILIO_PHONE_NUMBER || "";
    }

    async send(payload: SmsPayload): Promise<SmsResult> {
        if (!this.accountSid || !this.authToken) {
            return { success: false, error: "Twilio credentials not configured" };
        }

        try {
            // Dynamic import to prevent module-level SDK initialization during build
            const twilio = (await import("twilio")).default;
            const client = twilio(this.accountSid, this.authToken);

            const recipients = Array.isArray(payload.to) ? payload.to : [payload.to];

            const results = await Promise.all(recipients.map(to =>
                client.messages.create({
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
