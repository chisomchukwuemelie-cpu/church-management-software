
import { SmsProvider, SmsPayload, SmsResult } from "./types";

export class TermiiProvider implements SmsProvider {
    private apiKey: string;
    private baseUrl = "https://api.ng.termii.com/api/sms/send";
    private senderId: string;

    constructor(apiKey?: string, senderId?: string) {
        this.apiKey = apiKey || process.env.TERMII_API_KEY || "";
        this.senderId = senderId || process.env.TERMII_SENDER_ID || "N-Alert"; // Often defaults to N-Alert while verifying
    }

    async send(payload: SmsPayload): Promise<SmsResult> {
        if (!this.apiKey) {
            return { success: false, error: "Termii API Key not configured" };
        }

        try {
            // Termii requires JSON body
            const body = {
                to: Array.isArray(payload.to) ? payload.to.join(",") : payload.to,
                from: this.senderId,
                sms: payload.message,
                type: "plain",
                channel: "dnd", // 'dnd' covers enterprise route which delivers to DND numbers (more expensive but reliable)
                api_key: this.apiKey,
            };

            const response = await fetch(this.baseUrl, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(body),
            });

            const data = await response.json();

            if (response.ok && (data.code === "ok" || data.message_id)) {
                return {
                    success: true,
                    messageId: data.message_id
                };
            } else {
                return {
                    success: false,
                    error: data.message || "Termii generic error"
                };
            }

        } catch (error: any) {
            console.error("Termii Error:", error);
            return {
                success: false,
                error: error.message || "Unknown Termii network error"
            };
        }
    }
}
