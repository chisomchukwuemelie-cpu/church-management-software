import nodemailer from "nodemailer";

/**
 * System-level email utility for transactional emails (password resets, billing alerts, etc.)
 * Uses environment variables for SMTP configuration — separate from tenant-level comm settings.
 */

interface SendEmailOptions {
    to: string;
    subject: string;
    html: string;
    text?: string;
}

function getTransporter() {
    const host = process.env.SMTP_HOST;
    const port = parseInt(process.env.SMTP_PORT || "587", 10);
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;

    if (!host || !user || !pass) {
        return null;
    }

    return nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: { user, pass },
    });
}

export async function sendEmail({ to, subject, html, text }: SendEmailOptions): Promise<boolean> {
    const transporter = getTransporter();
    const from = process.env.SMTP_FROM || process.env.SMTP_USER || "noreply@rhemasuite.com";

    if (!transporter) {
        console.warn("[Email] SMTP not configured — email not sent. Subject:", subject, "To:", to);
        return false;
    }

    try {
        await transporter.sendMail({
            from: `"Rhema Suite" <${from}>`,
            to,
            subject,
            html,
            text: text || html.replace(/<[^>]*>/g, ""),
        });
        return true;
    } catch (error) {
        console.error("[Email] Failed to send:", error);
        return false;
    }
}

/**
 * Send a password reset email with a branded HTML template.
 */
export async function sendPasswordResetEmail(email: string, token: string): Promise<boolean> {
    const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
    const resetLink = `${baseUrl}/reset-password?token=${token}`;

    const html = `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="margin:0; padding:0; background-color:#020617; font-family:system-ui,-apple-system,sans-serif;">
        <div style="max-width:520px; margin:40px auto; padding:40px;">
            <div style="background:linear-gradient(135deg,#0f172a 0%,#1e1b4b 100%); border:1px solid rgba(255,255,255,0.05); border-radius:24px; padding:48px; text-align:center;">
                <h1 style="color:#fff; font-size:28px; font-weight:800; margin:0 0 8px; letter-spacing:-0.5px;">
                    Rhema Suite
                </h1>
                <p style="color:#64748b; font-size:13px; margin:0 0 32px; font-weight:600; text-transform:uppercase; letter-spacing:2px;">
                    Password Reset Request
                </p>
                <div style="background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.05); border-radius:16px; padding:24px; margin-bottom:32px;">
                    <p style="color:#94a3b8; font-size:14px; line-height:1.6; margin:0;">
                        We received a request to reset your password. Click the button below to create a new password. This link expires in <strong style="color:#e2e8f0;">1 hour</strong>.
                    </p>
                </div>
                <a href="${resetLink}" style="display:inline-block; background:#6366f1; color:#fff; padding:16px 40px; border-radius:100px; text-decoration:none; font-weight:700; font-size:14px; letter-spacing:0.5px;">
                    Reset Password
                </a>
                <p style="color:#334155; font-size:11px; margin-top:32px; line-height:1.5;">
                    If you didn't request this, you can safely ignore this email.<br>
                    Your password will remain unchanged.
                </p>
            </div>
            <p style="color:#1e293b; font-size:10px; text-align:center; margin-top:16px;">
                © ${new Date().getFullYear()} Rhema Suite · Powered by Trinity Haven
            </p>
        </div>
    </body>
    </html>
    `;

    return sendEmail({
        to: email,
        subject: "Reset your Rhema Suite password",
        html,
    });
}

/**
 * Send a billing reminder email.
 */
export async function sendBillingReminderEmail(
    email: string,
    tenantName: string,
    planName: string,
    expiryDate: string
): Promise<boolean> {
    const html = `
    <!DOCTYPE html>
    <html>
    <head><meta charset="utf-8"></head>
    <body style="margin:0; padding:0; background-color:#020617; font-family:system-ui,-apple-system,sans-serif;">
        <div style="max-width:520px; margin:40px auto; padding:40px;">
            <div style="background:linear-gradient(135deg,#0f172a 0%,#1e1b4b 100%); border:1px solid rgba(255,255,255,0.05); border-radius:24px; padding:48px;">
                <h1 style="color:#fff; font-size:24px; font-weight:800; margin:0 0 8px;">Rhema Suite</h1>
                <p style="color:#64748b; font-size:12px; margin:0 0 28px; font-weight:600; text-transform:uppercase; letter-spacing:2px;">Billing Reminder</p>
                <div style="background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.05); border-radius:16px; padding:24px; margin-bottom:24px;">
                    <p style="color:#94a3b8; font-size:14px; line-height:1.6; margin:0;">
                        Hi <strong style="color:#e2e8f0;">${tenantName}</strong>,<br><br>
                        Your <strong style="color:#6366f1;">${planName}</strong> subscription will expire on <strong style="color:#e2e8f0;">${expiryDate}</strong>. 
                        Please renew to avoid service interruption.
                    </p>
                </div>
                <a href="${process.env.NEXTAUTH_URL || "http://localhost:3000"}/admin/billing" style="display:inline-block; background:#6366f1; color:#fff; padding:14px 36px; border-radius:100px; text-decoration:none; font-weight:700; font-size:13px;">
                    Manage Subscription
                </a>
            </div>
        </div>
    </body>
    </html>
    `;

    return sendEmail({
        to: email,
        subject: `Rhema Suite: Your ${planName} subscription expires on ${expiryDate}`,
        html,
    });
}
