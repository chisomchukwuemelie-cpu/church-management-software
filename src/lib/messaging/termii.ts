/**
 * Termii SMS Integration for Rhema Suite
 * Engineered for high-deliverability across African networks (DND bypass).
 */

const TERMII_BASE_URL = "https://api.ng.termii.com/api/sms/send";

interface TermiiPayload {
    to: string | string[]; // Phone number(s) including country code (e.g., 2348123456789)
    from: string; // Registered Sender ID (e.g., RHEMA)
    sms: string; // Message content
    api_key: string;
    type?: string; // e.g. 'plain'
    channel?: string; // 'dnd', 'whatsapp', or 'generic'
}

export async function sendTermiiSMS(to: string | string[], message: string, senderId?: string) {
    const apiKey = process.env.TERMII_API_KEY;
    const defaultSender = process.env.TERMII_SENDER_ID || "RHEMA";

    if (!apiKey) {
        console.warn("Termii API Key missing. SMS aborted.");
        return { success: false, message: "API key missing" };
    }

    // Format phone numbers (Termii requires strictly numbers, no `+`)
    const formatNumber = (num: string) => num.replace(/\D/g, "");

    const payload: TermiiPayload = {
        to: Array.isArray(to) ? to.map(formatNumber) : formatNumber(to),
        from: senderId || defaultSender,
        sms: message,
        api_key: apiKey,
        type: "plain",
        channel: "dnd" // 'dnd' guarantees delivery to numbers on Do Not Disturb in Nigeria
    };

    try {
        const response = await fetch(TERMII_BASE_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(payload)
        });

        const data = await response.json();

        if (response.ok && data.message_id) {
            return { success: true, messageId: data.message_id, data };
        } else {
            console.error("Termii SMS Error:", data);
            return { success: false, error: data.message || "Unknown Termii Error" };
        }
    } catch (error: any) {
        console.error("Failed to execute Termii request:", error);
        return { success: false, error: error.message };
    }
}
