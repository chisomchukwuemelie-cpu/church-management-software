/**
 * Shared API security utilities.
 *
 * withAuth   – validates session and returns { session, tenantId } or a 401 response
 * rateLimit  – in-memory sliding window rate limiter (resets on server restart;
 *              swap for Redis/Upstash for multi-instance deployments)
 * validateBody – strips unknown fields and checks required keys
 */

import { auth } from "@/auth";
import { NextResponse } from "next/server";

// ─── In-memory rate limiter ───────────────────────────────────────────────────

type RateLimitEntry = { count: number; resetAt: number };
const rlStore = new Map<string, RateLimitEntry>();

/**
 * Returns a 429 response if the key exceeds the limit within the window.
 * Returns null if the request is allowed.
 *
 * @param key      – unique identifier (IP + route, or tenantId + route)
 * @param limit    – max requests allowed in the window
 * @param windowMs – window size in milliseconds
 */
export function rateLimit(key: string, limit = 60, windowMs = 60_000): NextResponse | null {
    const now = Date.now();
    const entry = rlStore.get(key);

    if (!entry || entry.resetAt < now) {
        rlStore.set(key, { count: 1, resetAt: now + windowMs });
        return null;
    }

    if (entry.count >= limit) {
        return NextResponse.json(
            { error: "Too many requests. Please slow down." },
            {
                status: 429,
                headers: {
                    "Retry-After": String(Math.ceil((entry.resetAt - now) / 1000)),
                    "X-RateLimit-Limit": String(limit),
                    "X-RateLimit-Remaining": "0",
                }
            }
        );
    }

    entry.count++;
    return null;
}

// Cleanup old entries every 5 minutes to prevent memory leak
setInterval(() => {
    const now = Date.now();
    for (const [key, val] of rlStore) {
        if (val.resetAt < now) rlStore.delete(key);
    }
}, 5 * 60 * 1000);

// ─── Auth guard ───────────────────────────────────────────────────────────────

type AuthResult =
    | { ok: true; tenantId: string; userId: string }
    | { ok: false; response: NextResponse };

/**
 * Validates that the request has an authenticated session with a tenantId.
 */
export async function withAuth(_req?: Request): Promise<AuthResult> {
    const session = await auth();
    const tenantId = (session?.user as any)?.tenantId as string | undefined;
    const userId = (session?.user as any)?.id as string | undefined;

    if (!session || !tenantId) {
        return {
            ok: false,
            response: NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        };
    }

    return { ok: true, tenantId, userId: userId ?? "" };
}

// ─── Input sanitization ───────────────────────────────────────────────────────

/** Truncates strings to avoid oversized payloads and strips nullbytes */
export function sanitizeString(val: unknown, maxLen = 1000): string {
    if (typeof val !== "string") return "";
    return val.replace(/\0/g, "").trim().slice(0, maxLen);
}

/** Validates that required fields are present and non-empty */
export function requireFields(
    body: Record<string, unknown>,
    fields: string[]
): { valid: true } | { valid: false; response: NextResponse } {
    const missing = fields.filter((f) => !body[f] || String(body[f]).trim() === "");
    if (missing.length > 0) {
        return {
            valid: false,
            response: NextResponse.json(
                { error: `Missing required fields: ${missing.join(", ")}` },
                { status: 400 }
            )
        };
    }
    return { valid: true };
}
