
export interface SmsPayload {
    to: string;       // E.164 format preferably (+234...)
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
