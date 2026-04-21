import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { format, startOfWeek, subWeeks, endOfDay, startOfDay } from "date-fns";
import { sendTermiiSMS } from "@/lib/messaging/termii";
import { sendWhatsAppMessage } from "@/lib/messaging/whatsapp";
import { runMonthlySmsCredit } from "@/lib/sms-credits";

// To secure the cron endpoint we check a custom header
const CRON_SECRET = process.env.CRON_SECRET || "local-cron-development";

// Basic Template Parser
const parseTemplate = (body: string, member: any) => {
    return body
        .replace(/{{firstName}}/g, member.firstName || "")
        .replace(/{{lastName}}/g, member.lastName || "")
        .replace(/{{churchName}}/g, member.tenant?.name || "Our Church");
};

// ─────────────────────────────────────────────────────────────────────────────
// JOB: WEEKLY_COMPLIANCE_CHECK
// Runs every Monday. Scans all LOCAL_CHURCH tenants for missing Sunday reports.
// Creates ComplianceFlag records and alerts the parent Zone Admin via SMS.
// ─────────────────────────────────────────────────────────────────────────────

async function runWeeklyComplianceCheck() {
    const now = new Date();

    // The Sunday we're checking = last Sunday
    const lastSunday = startOfWeek(now, { weekStartsOn: 0 }); // Week starts on Sunday
    // If today is Monday, startOfWeek gives us yesterday (Sunday) — perfect
    const sundayStart = startOfDay(lastSunday);
    const sundayEnd   = endOfDay(lastSunday);

    const log: any[] = [];

    // 1. Get all active LOCAL_CHURCH tenants
    const churches = await prisma.tenant.findMany({
        where: { unitType: "LOCAL_CHURCH", active: true },
        select: {
            id: true,
            name: true,
            parentId: true,
            leaderPhone: true,
        },
    });

    for (const church of churches) {
        const flags: string[] = [];

        // 2a. Check if ServiceReport was submitted for last Sunday
        const hasReport = await prisma.serviceReport.findFirst({
            where: {
                tenantId: church.id,
                date: { gte: sundayStart, lte: sundayEnd },
            },
        });

        if (!hasReport) {
            flags.push("MISSING_ATTENDANCE");
            flags.push("MISSING_REPORT");
        }

        // 2b. Check if any INCOME transaction was recorded for last Sunday
        const hasFinance = await prisma.transaction.findFirst({
            where: {
                tenantId: church.id,
                category: "INCOME",
                date: { gte: sundayStart, lte: sundayEnd },
            },
        });

        if (!hasFinance) {
            flags.push("MISSING_FINANCE");
        }

        // 3. Create ComplianceFlag records (one per type per week — @@unique prevents dupes)
        for (const flagType of flags) {
            try {
                await prisma.complianceFlag.upsert({
                    where: {
                        tenantId_weekOf_type: {
                            tenantId: church.id,
                            weekOf: sundayStart,
                            type: flagType,
                        },
                    },
                    create: {
                        tenantId: church.id,
                        weekOf: sundayStart,
                        type: flagType,
                        status: "OPEN",
                    },
                    update: {}, // Don't overwrite if already exists
                });
            } catch {
                // Already exists — skip
            }
        }

        // 4. If there are flags, find the Zone Admin (parent unit admin) and send SMS alert
        if (flags.length > 0 && church.parentId) {
            // Find a ZONAL_ADMIN or CHURCH_ADMIN user in the parent unit
            const zoneAdmin = await prisma.user.findFirst({
                where: {
                    tenantId: church.parentId,
                    unitRole: { in: ["ZONAL_ADMIN", "REGIONAL_ADMIN", "DISTRICT_ADMIN", "HQ_ADMIN"] },
                },
            });

            if (zoneAdmin?.email) {
                const missingItems = flags
                    .map((f) => f.replace(/_/g, " ").toLowerCase())
                    .join(", ");

                const alertMessage =
                    `⚠️ RHEMA ALERT: ${church.name} has not submitted their Sunday report.\n` +
                    `Missing: ${missingItems}.\n` +
                    `Week of: ${format(sundayStart, "dd MMM yyyy")}.\n` +
                    `Please follow up with the church admin.`;

                // Try to send SMS if the zone admin has a linked member with phone
                const zoneAdminMember = await prisma.member.findFirst({
                    where: { email: zoneAdmin.email },
                });

                if (zoneAdminMember?.phone) {
                    await sendTermiiSMS(zoneAdminMember.phone, alertMessage).catch(() => null);
                }
            }

            log.push({
                church: church.name,
                weekOf: sundayStart,
                flags,
                escalated: true,
            });
        }
    }

    // 5. Escalate flags that are still OPEN after 48 hours
    const fortyEightHoursAgo = new Date(now.getTime() - 48 * 60 * 60 * 1000);
    await prisma.complianceFlag.updateMany({
        where: {
            status: "OPEN",
            createdAt: { lte: fortyEightHoursAgo },
        },
        data: {
            status: "ESCALATED",
            escalatedAt: now,
        },
    });

    return log;
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN POST HANDLER
// ─────────────────────────────────────────────────────────────────────────────

export async function POST(req: Request) {
    const authHeader = req.headers.get("Authorization");

    // Skip auth in local dev for testing if token is missing
    if (process.env.NODE_ENV === "production" && authHeader !== `Bearer ${CRON_SECRET}`) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const body = await req.json().catch(() => ({}));
        const job  = body.job ?? "ALL"; // Run ALL jobs by default

        const results: Record<string, any> = {};

        // ── Job: DISCIPLESHIP_TRIGGERS ─────────────────────────────────────
        if (job === "ALL" || job === "DISCIPLESHIP_TRIGGERS") {
            const triggers = await prisma.autoTrigger.findMany({
                where: { isActive: true },
                include: { template: true, tenant: true }
            });

            const today = new Date();
            const currentMonthDay = format(today, "MM-dd");
            const executionLog: any[] = [];

            for (const trigger of triggers) {
                const template = trigger.template;
                if (!template) continue;

                let recipients: any[] = [];

                if (trigger.event === "BIRTHDAY") {
                    const members = await prisma.member.findMany({
                        where: { tenantId: trigger.tenantId, status: { not: "ARCHIVED" } },
                        include: { tenant: true }
                    });
                    recipients = members.filter(m => m.dob && format(new Date(m.dob), "MM-dd") === currentMonthDay);
                }

                if (trigger.event === "FIRST_TIMER_NEW") {
                    const yesterday = new Date();
                    yesterday.setDate(yesterday.getDate() - 1);
                    recipients = await prisma.member.findMany({
                        where: {
                            tenantId: trigger.tenantId,
                            status: "VISITOR",
                            joinedAt: { gte: yesterday }
                        },
                        include: { tenant: true }
                    });
                }

                for (const member of recipients) {
                    if (!member.phone) continue;

                    const existingLog = await prisma.communicationRecord.findFirst({
                        where: {
                            templateId: template.id,
                            memberId: member.id,
                            createdAt: { gte: new Date(new Date().setHours(0, 0, 0, 0)) }
                        }
                    });

                    if (existingLog) continue;

                    const parsedMessage = parseTemplate(template.body, member);
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    let result: any = { success: false, error: "Unsupported channel" };

                    if (template.type === "SMS") {
                        result = await sendTermiiSMS(member.phone, parsedMessage);
                    } else if (template.type === "WHATSAPP") {
                        result = await sendWhatsAppMessage({ to: member.phone, message: parsedMessage });
                    }

                    await prisma.communicationRecord.create({
                        data: {
                            type: template.type,
                            recipient: member.phone,
                            status: result.success ? "SENT" : "FAILED",
                            error: result.success ? null : (result.error || "Unknown error"),
                            memberId: member.id,
                            templateId: template.id,
                            tenantId: member.tenantId
                        }
                    });

                    executionLog.push({ member: member.id, event: trigger.event, status: result.success });
                }
            }

            results.discipleship = { processed: executionLog.length, log: executionLog };
        }

        // ── Job: WEEKLY_COMPLIANCE_CHECK ───────────────────────────────────
        if (job === "ALL" || job === "WEEKLY_COMPLIANCE_CHECK") {
            const complianceLog = await runWeeklyComplianceCheck();
            results.compliance = { flagged: complianceLog.length, log: complianceLog };
        }

        // ── Job: MONTHLY_SMS_CREDIT ─────────────────────────────────────────
        // Run on 1st of each month via Vercel cron.
        // Credits 416 SMS units to every ACTIVE ANNUAL subscriber.
        // Monthly subscribers get their full 500 reset automatically on each payment.
        //
        // Vercel cron trigger: { "job": "MONTHLY_SMS_CREDIT" }
        // Schedule (vercel.json): { "path": "/api/webhooks/trigger", "schedule": "0 6 1 * *" }
        if (job === "MONTHLY_SMS_CREDIT") {
            const creditResult = await runMonthlySmsCredit();
            results.smsCredits = {
                processed: creditResult.processed,
                unitsEach: 416,   // Math.floor(5000 / 12)
                log: creditResult.log,
            };
        }

        return NextResponse.json({ success: true, results });

    } catch (error: any) {
        console.error("Cron job failed:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

