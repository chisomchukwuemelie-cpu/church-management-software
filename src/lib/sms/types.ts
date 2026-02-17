
export interface SmsPayload {
    to: string | string[];       // E.164 format or array of them
    message: string;
}

export interface SmsResult {
    success: boolean;
    messageId?: string; // Provider's ID for tracking
    error?: string;
}

export interface SmsProvider {
    send(payload: SmsPayload): Promise<SmsResult>;
}
