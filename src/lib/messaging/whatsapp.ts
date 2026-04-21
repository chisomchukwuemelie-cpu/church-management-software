/**
 * Twilio WhatsApp Integration for Rhema Suite
 * Requires setting up a Twilio Sender sandbox or approved WA Business account.
 */

interface WhatsAppPayload {
    to: string; // e.g., +2348123456789 (must include + for Twilio)
    message: string;
}

export async function sendWhatsAppMessage({ to, message }: WhatsAppPayload) {
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const fromPhoneNumber = process.env.TWILIO_PHONE_NUMBER; // Must be in format 'whatsapp:+14155238886'

    if (!accountSid || !authToken || !fromPhoneNumber) {
        console.warn("Twilio WhatsApp credentials missing. Message aborted.");
        return { success: false, error: "Missing Twilio credentials" };
    }

    // Ensure the `to` number is formatted properly with + and 'whatsapp:'
    const formattedTo = `whatsapp:${to.startsWith("+") ? to : `+${to}`}`;
    
    // Twilio requires form-urlencoded data for sending messages
    const url = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`;
    const body = new URLSearchParams({
        To: formattedTo,
        From: fromPhoneNumber,
        Body: message
    });

    try {
        const response = await fetch(url, {
            method: "POST",
            headers: {
                "Authorization": `Basic ${Buffer.from(`${accountSid}:${authToken}`).toString("base64")}`,
                "Content-Type": "application/x-www-form-urlencoded"
            },
            body: body.toString()
        });

        const data = await response.json();

        if (response.ok && data.sid) {
            return { success: true, messageId: data.sid, data };
        } else {
            console.error("Twilio WA Error:", data);
            return { success: false, error: data.message || "Unknown Twilio Error" };
        }
    } catch (error: any) {
        console.error("Failed to execute Twilio WhatsApp request:", error);
        return { success: false, error: error.message };
    }
}
