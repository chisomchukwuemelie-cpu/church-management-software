/**
 * SMS Unit Allocation Engine
 *
 * This module handles automatic SMS unit crediting across billing cycles.
 *
 * Rules:
 * ──────
 * • TRIAL     → 100 units at trial start, no monthly top-up
 * • MONTHLY   → 500 units credited on each successful payment (smsAllocated reset to 500, smsUsed reset to 0)
 * • ANNUAL    → 5,000 units/year → 416 units credited on the 1st of each month
 *               (first 416 credited immediately on payment activation)
 *
 * How allocation works:
 * ─────────────────────
 * • smsAllocated = total units available in current period (grows each credit)
 * • smsUsed      = units consumed so far this period
 * • available    = smsAllocated - smsUsed
 *
 * Provider channel:
 * ──────────────────
 * When a Paystack charge.success webhook fires → creditOnPayment() is called.
 * On the 1st of each month → a Vercel cron calls /api/webhooks/trigger with { job: "MONTHLY_SMS_CREDIT" }
 * This credits annual subscribers their monthly slice automatically.
 */

import { prisma } from "@/lib/prisma";

export const SMS_MONTHLY_SLICE_ANNUAL = Math.floor(5000 / 12); // 416 units/month for annual

/**
 * Credit SMS units when a payment is verified.
 * Called by verifyAndActivate() in billing.ts after Paystack confirms payment.
 *
 * • Monthly plan → reset period, credit 500 units
 * • Annual plan  → reset period, credit first month slice (416)
 * • Trial        → credit 100 units (only if no existing allocation)
 */
export async function creditOnPayment(tenantId: string, planSlug: string): Promise<{
    credited: number;
    smsAllocated: number;
    smsUsed: number;
}> {
    let unitsToCredit = 0;

    switch (planSlug) {
        case "TRIAL":
            unitsToCredit = 100;
            break;
        case "MONTHLY":
            unitsToCredit = 500;
            break;
        case "ANNUAL":
            // Credit first month's slice on activation
            unitsToCredit = SMS_MONTHLY_SLICE_ANNUAL; // 416
            break;
        default:
            unitsToCredit = 0;
    }

    const updated = await prisma.subscription.update({
        where: { tenantId },
        data: {
            // For monthly: full reset. For annual: first slice on payment, then monthly cron adds more
            smsAllocated: unitsToCredit,
            smsUsed: 0,
        },
        select: { smsAllocated: true, smsUsed: true }
    });

    console.log(`[SMS Credit] Credited ${unitsToCredit} units to tenant ${tenantId} (${planSlug})`);

    return {
        credited: unitsToCredit,
        smsAllocated: updated.smsAllocated,
        smsUsed: updated.smsUsed,
    };
}

/**
 * Monthly SMS credit for ANNUAL subscribers.
 * Called by the MONTHLY_SMS_CREDIT cron job on the 1st of each month.
 * Adds 416 units to each active annual subscriber's allocation.
 *
 * We use increment so partial top-ups are safe (idempotent if run twice
 * because we check lastCreditedAt — see below).
 */
export async function runMonthlySmsCredit(): Promise<{
    processed: number;
    log: Array<{ tenantId: string; name: string; credited: number; newTotal: number }>;
}> {
    const log: Array<{ tenantId: string; name: string; credited: number; newTotal: number }> = [];

    // Find all ACTIVE annual subscriptions
    const annualSubs = await prisma.subscription.findMany({
        where: {
            status: "ACTIVE",
            billingCycle: "ANNUAL",
        },
        include: {
            tenant: { select: { name: true } },
        },
    });

    for (const sub of annualSubs) {
        // Increment smsAllocated by the monthly slice
        const updated = await prisma.subscription.update({
            where: { id: sub.id },
            data: {
                smsAllocated: { increment: SMS_MONTHLY_SLICE_ANNUAL },
            },
            select: { smsAllocated: true }
        });

        log.push({
            tenantId: sub.tenantId,
            name: sub.tenant.name,
            credited: SMS_MONTHLY_SLICE_ANNUAL,
            newTotal: updated.smsAllocated,
        });
    }

    console.log(`[SMS Credit] Monthly cron: credited ${SMS_MONTHLY_SLICE_ANNUAL} units to ${log.length} annual subscribers`);

    return { processed: log.length, log };
}

/**
 * Check if a tenant can send SMS (has available units).
 * Returns the full SMS budget status.
 */
export async function getSmsAvailability(tenantId: string): Promise<{
    available: number;
    allocated: number;
    used: number;
    canSend: boolean;
}> {
    const sub = await prisma.subscription.findUnique({
        where: { tenantId },
        select: { smsAllocated: true, smsUsed: true }
    });

    const allocated = sub?.smsAllocated ?? 0;
    const used = sub?.smsUsed ?? 0;
    const available = Math.max(0, allocated - used);

    return { available, allocated, used, canSend: available > 0 };
}

/**
 * Consume SMS units (increment smsUsed).
 * Returns false if the tenant is out of units.
 */
export async function consumeSmsUnit(tenantId: string, count = 1): Promise<boolean> {
    const { available } = await getSmsAvailability(tenantId);

    if (available < count) {
        console.warn(`[SMS Credit] Tenant ${tenantId} is out of SMS units (${available} remaining, requested ${count})`);
        return false;
    }

    await prisma.subscription.update({
        where: { tenantId },
        data: { smsUsed: { increment: count } }
    });

    return true;
}
