"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";
import { processTrigger } from "./communications";
import { sendFirstTimerWelcomeSms, sendMemberLoginSms } from "./onboarding";

export type ScanResult = {
    success: boolean;
    type: "MEMBER" | "DEPARTMENT" | "EVENT" | "UNKNOWN";
    id: string;
    name: string;
    details?: any;
    error?: string;
};

/**
 * Auto-create or retrieve today's service event.
 * Sunday = SUNDAY_SERVICE, Wednesday = MIDWEEK, otherwise = MIDWEEK.
 */
export async function getOrCreateTodaysService(tenantId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const dayOfWeek = today.getDay(); // 0=Sunday, 3=Wednesday
    const isService = dayOfWeek === 0; // Sunday
    const serviceType = isService ? "SUNDAY" : "MIDWEEK";
    const serviceName = isService ? "Sunday Service" : dayOfWeek === 3 ? "Midweek Service" : "Church Service";

    // Look for any approved event today
    let event = await prisma.event.findFirst({
        where: {
            tenantId,
            date: { gte: today, lt: tomorrow },
            status: "APPROVED"
        },
        orderBy: { date: "asc" }
    });

    if (!event) {
        // Auto-create today's service event
        event = await prisma.event.create({
            data: {
                name: serviceName,
                type: serviceType,
                date: new Date(),
                status: "APPROVED",
                tenantId
            }
        });
    }

    return event;
}

/**
 * Auto-update ServiceReport demographics after a check-in.
 * Increments menCount/womenCount/childrenCount/teenagersCount/firstTimers/totalAttendance.
 */
export async function autoUpdateServiceReport(tenantId: string, memberId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const dayOfWeek = today.getDay();
    const serviceType = dayOfWeek === 0 ? "SUNDAY_SERVICE" : "MIDWEEK";

    // Find or create today's ServiceReport
    let report = await prisma.serviceReport.findFirst({
        where: {
            tenantId,
            date: { gte: today, lt: tomorrow },
            serviceType
        }
    });

    if (!report) {
        report = await prisma.serviceReport.create({
            data: {
                date: new Date(),
                serviceType,
                tenantId
            }
        });
    }

    // Fetch member demographics
    const member = await prisma.member.findUnique({
        where: { id: memberId },
        select: { gender: true, dob: true, status: true }
    });

    if (!member) return;

    // Calculate age for child/teen classification
    let increment: any = { totalAttendance: { increment: 1 } };

    if (member.dob) {
        const age = Math.floor((Date.now() - member.dob.getTime()) / (365.25 * 24 * 60 * 60 * 1000));
        if (age < 13) {
            increment.childrenCount = { increment: 1 };
        } else if (age < 18) {
            increment.teenagersCount = { increment: 1 };
        } else if (member.gender === "MALE") {
            increment.menCount = { increment: 1 };
        } else if (member.gender === "FEMALE") {
            increment.womenCount = { increment: 1 };
        } else {
            increment.menCount = { increment: 1 }; // Default to men if gender not set
        }
    } else {
        // No DOB — classify by gender only (assume adult)
        if (member.gender === "FEMALE") {
            increment.womenCount = { increment: 1 };
        } else {
            increment.menCount = { increment: 1 };
        }
    }

    // First-timer detection
    if (member.status === "VISITOR") {
        increment.firstTimers = { increment: 1 };
    }

    await prisma.serviceReport.update({
        where: { id: report.id },
        data: increment
    });
}

/**
 * Identify what was scanned.
 * CCI Style: Different entities have unique QR codes.
 */
export async function identifyScanTarget(payload: string): Promise<ScanResult> {
    const session = await auth();
    if (!session?.user?.tenantId) {
        return { success: false, type: "UNKNOWN", id: "", name: "", error: "Unauthorized" };
    }
    const tenantId = session.user.tenantId;

    // 1. Check if it's a Member (memberCode or ID)
    const member = await prisma.member.findFirst({
        where: {
            OR: [
                { id: payload },
                { memberCode: payload }
            ],
            tenantId
        },
        select: { id: true, firstName: true, lastName: true, status: true }
    });

    if (member) {
        return {
            success: true,
            type: "MEMBER",
            id: member.id,
            name: `${member.firstName} ${member.lastName}`,
            details: { status: member.status }
        };
    }

    // 2. Check if it's a Department QR
    const department = await prisma.department.findFirst({
        where: { qrCode: payload, tenantId },
        select: { id: true, name: true }
    });

    if (department) {
        return {
            success: true,
            type: "DEPARTMENT",
            id: department.id,
            name: department.name
        };
    }

    // 3. Check if it's an Event QR
    const event = await prisma.event.findFirst({
        where: { qrCode: payload, tenantId },
        select: { id: true, name: true, type: true }
    });

    if (event) {
        return {
            success: true,
            type: "EVENT",
            id: event.id,
            name: event.name,
            details: { eventType: event.type }
        };
    }

    return {
        success: false,
        type: "UNKNOWN",
        id: "",
        name: "",
        error: "Unrecognized QR code"
    };
}

/**
 * Identify what was scanned WITHOUT requiring authentication (for public kiosk/smartphones).
 */
export async function publicIdentifyScanTarget(payload: string): Promise<ScanResult> {
    // 1. Check if it's a Department QR (globally unique string)
    const department = await prisma.department.findFirst({
        where: { qrCode: payload },
        select: { id: true, name: true, tenantId: true, whatsappLink: true }
    });

    if (department) {
        return {
            success: true,
            type: "DEPARTMENT",
            id: department.id,
            name: department.name,
            details: {
                tenantId: department.tenantId,
                whatsappLink: department.whatsappLink
            }
        };
    }

    // 2. Check if it's an Event QR
    const event = await prisma.event.findFirst({
        where: { qrCode: payload },
        select: { id: true, name: true, type: true, tenantId: true }
    });

    if (event) {
        return {
            success: true,
            type: "EVENT",
            id: event.id,
            name: event.name,
            details: {
                eventType: event.type,
                tenantId: event.tenantId
            }
        };
    }

    return {
        success: false,
        type: "UNKNOWN",
        id: "",
        name: "",
        error: "Invalid or expired QR code"
    };
}

/**
 * Universal Check-In (CCI Style)
 * Automatically routes the scan based on detected type.
 * If targetPayload is "__AUTO_SERVICE__", it auto-selects today's service (Quick Service Mode).
 */
export async function processUniversalScan(targetPayload: string, memberPayload: string) {
    const session = await auth();
    if (!session?.user?.tenantId) return { success: false, error: "Unauthorized" };
    const tenantId = session.user.tenantId;

    try {
        // 1. Resolve Member
        const member = await prisma.member.findFirst({
            where: {
                OR: [{ id: memberPayload }, { memberCode: memberPayload }],
                tenantId
            }
        });
        if (!member) return { success: false, error: "Member not found" };

        // 2. Resolve Target (Department, Event, or Auto-Service)
        let eventId: string | null = null;
        let metadata: any = { scanSource: "Universal Kiosk" };
        let targetName = "";

        if (targetPayload === "__AUTO_SERVICE__") {
            // Quick Service Mode — auto-select today's service
            const serviceEvent = await getOrCreateTodaysService(tenantId);
            eventId = serviceEvent.id;
            targetName = serviceEvent.name;
            metadata.mode = "Quick Service";
        } else {
            const target = await identifyScanTarget(targetPayload);

            if (target.type === "EVENT") {
                eventId = target.id;
                targetName = target.name;
            } else if (target.type === "DEPARTMENT") {
                // Find or create a "Ministry Serving" event for today for this department
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                const tomorrow = new Date(today);
                tomorrow.setDate(tomorrow.getDate() + 1);

                let deptEvent = await prisma.event.findFirst({
                    where: {
                        departmentId: target.id,
                        date: { gte: today, lt: tomorrow },
                        tenantId
                    }
                });

                if (!deptEvent) {
                    deptEvent = await prisma.event.create({
                        data: {
                            name: `${target.name} Serving`,
                            type: "DEPARTMENTAL",
                            date: new Date(),
                            departmentId: target.id,
                            status: "APPROVED",
                            tenantId
                        }
                    });
                }
                eventId = deptEvent.id;
                targetName = target.name;
                metadata.mode = "Ministry Serving";
            } else {
                // Unknown target — fallback to today's service
                const serviceEvent = await getOrCreateTodaysService(tenantId);
                eventId = serviceEvent.id;
                targetName = serviceEvent.name;
                metadata.mode = "Auto-Fallback Service";
            }
        }

        if (!eventId) {
            return { success: false, error: "No active event found" };
        }

        // 3. Record Attendance
        const res = await recordQRCheckIn(member.id, eventId, JSON.stringify(metadata));

        // 4. Auto-update ServiceReport demographics
        if (!res.alreadyCheckedIn) {
            await autoUpdateServiceReport(tenantId, member.id);
        }

        // Auto-update First-Timers funnel if member is VISITOR
        if (member.status === "VISITOR") {
            revalidatePath("/admin");
        }

        if (!res.success) {
            return { success: false, error: res.error || "Check-in failed" };
        }

        return {
            success: true,
            alreadyCheckedIn: res.alreadyCheckedIn,
            memberName: `${member.firstName} ${member.lastName}`,
            targetName
        };

    } catch (e) {
        console.error(e);
        return { success: false, error: "Processing failed" };
    }
}

/**
 * Enhanced Check-In with Metadata and Time
 */
export async function recordQRCheckIn(memberId: string, eventId: string, metadata?: string) {
    const session = await auth();
    if (!session?.user?.tenantId) return { success: false, error: "Unauthorized" };

    try {
        const existing = await prisma.attendance.findUnique({
            where: { eventId_memberId: { eventId, memberId } }
        });

        if (existing) {
            return { success: true, alreadyCheckedIn: true };
        }

        await prisma.attendance.create({
            data: {
                eventId,
                memberId,
                status: "PRESENT",
                checkInTime: new Date(),
                metadata: metadata || null
            }
        });

        revalidatePath("/admin/events");
        revalidatePath("/app/events");
        return { success: true, alreadyCheckedIn: false };
    } catch (error) {
        console.error("QR check-in error:", error);
        return { success: false, error: "Check-in failed" };
    }
}

/**
 * Public First-Timer Registration Flow
 */
export async function registerFirstTimer(data: {
    firstName: string;
    lastName: string;
    phone: string;
    email?: string;
    middleName?: string;
    title?: string;
    gender?: string;
    dob?: string;
    maritalStatus?: string;
    address?: string;
    city?: string;
    state?: string;
    postalCode?: string;
    occupation?: string;
    nationality?: string;
    previousChurch?: string;
    tenantId: string;
    howHeard?: string;
    role?: string;
    departmentIds?: string[];
}) {
    try {
        const existing = await prisma.member.findFirst({
            where: { phone: data.phone, tenantId: data.tenantId }
        });

        if (existing) {
            // Auto-check-in existing member to today's service
            try {
                const serviceEvent = await getOrCreateTodaysService(data.tenantId);
                await recordQRCheckIn(existing.id, serviceEvent.id, JSON.stringify({ scanSource: "First-Timer Re-Registration" }));
            } catch { /* Non-critical — don't block registration */ }
            return { success: true, memberId: existing.id, isExisting: true, memberCode: existing.memberCode };
        }

        const count = await prisma.member.count({ where: { tenantId: data.tenantId } });
        const memberCode = `MEM-${new Date().getFullYear()}-${String(count + 1).padStart(4, "0")}`;

        const member = await prisma.member.create({
            data: {
                firstName: data.firstName,
                lastName: data.lastName,
                middleName: data.middleName,
                title: data.title,
                phone: data.phone,
                email: data.email || undefined,
                gender: data.gender,
                dob: data.dob ? new Date(data.dob) : undefined,
                maritalStatus: data.maritalStatus,
                address: data.address,
                city: data.city,
                state: data.state,
                postalCode: data.postalCode,
                occupation: data.occupation,
                nationality: data.nationality,
                previousChurch: data.previousChurch,
                status: "VISITOR",
                role: data.role || "MEMBER",
                memberCode,
                tenantId: data.tenantId,
                departmentMembers: data.departmentIds ? {
                    create: data.departmentIds.map(deptId => ({
                        departmentId: deptId,
                        role: "MEMBER"
                    }))
                } : undefined
            }
        });

        // Trigger automated communications (MEMBER_CREATED)
        await processTrigger("MEMBER_CREATED", member.id, data.tenantId);

        // Send Onboarding SMS (Profile completion link + App Download)
        await sendFirstTimerWelcomeSms(member.id, data.tenantId);
        
        // Also send Member Portal Login Credentials to first-timers
        await sendMemberLoginSms(member.id, data.tenantId);

        // Auto-check-in the new member to today's service
        try {
            const serviceEvent = await getOrCreateTodaysService(data.tenantId);
            await recordQRCheckIn(member.id, serviceEvent.id, JSON.stringify({ scanSource: "First-Timer Registration" }));
            await autoUpdateServiceReport(data.tenantId, member.id);
        } catch { /* Non-critical — don't block registration */ }

        revalidatePath("/admin");
        return { success: true, memberId: member.id, isExisting: false, memberCode: member.memberCode };
    } catch (error) {
        console.error("Registration error:", error);
        return { success: false, error: "Registration failed" };
    }
}

/**
 * Admin helpers
 */
export async function getEventsForQR() {
    const session = await auth();
    if (!session?.user?.tenantId) return [];
    return await prisma.event.findMany({
        where: { tenantId: session.user.tenantId, status: "APPROVED" },
        orderBy: { date: "asc" },
        take: 20
    });
}

export async function setEntityQR(type: "DEPARTMENT" | "EVENT", id: string, qrCode: string) {
    const session = await auth();
    if (!session?.user?.tenantId) return { success: false, error: "Unauthorized" };

    if (type === "DEPARTMENT") {
        await prisma.department.update({ where: { id }, data: { qrCode } });
    } else {
        await prisma.event.update({ where: { id }, data: { qrCode } });
    }

    return { success: true };
}

export async function getDepartmentsForRegistration() {
    const session = await auth();
    const tenantId = session?.user?.tenantId;
    if (!tenantId) return [];

    return await prisma.department.findMany({
        where: { tenantId },
        select: { id: true, name: true, description: true }
    });
}

// ============================================
// PUBLIC CHECK-IN KIOSK ACTIONS (No auth required)
// ============================================

export async function publicMemberSearch(query: string, tenantId: string) {
    "use server";
    if (!query || query.trim().length < 2 || !tenantId) return { results: [], households: [] };

    const searchTerm = query.trim();

    try {
        // Search by phone (full or last digits) or by name within tenant
        const members = await prisma.member.findMany({
            where: {
                tenantId,
                OR: [
                    { phone: { contains: searchTerm } },
                    { firstName: { contains: searchTerm, mode: "insensitive" as any } },
                    { lastName: { contains: searchTerm, mode: "insensitive" as any } },
                ]
            },
            select: {
                id: true,
                firstName: true,
                lastName: true,
                avatar: true,
                memberCode: true,
                phone: true,
                gender: true,
                status: true,
                householdId: true,
            },
            take: 10,
            orderBy: { firstName: "asc" }
        });

        if (members.length === 0) return { results: [], households: [] };

        // Group by household for family check-in
        const householdIds = [...new Set(members.filter(m => m.householdId).map(m => m.householdId!))];
        let householdMembers: any[] = [];

        if (householdIds.length > 0) {
            householdMembers = await prisma.member.findMany({
                where: {
                    tenantId,
                    householdId: { in: householdIds },
                    id: { notIn: members.map(m => m.id) } // Don't duplicate already-found members
                },
                select: {
                    id: true,
                    firstName: true,
                    lastName: true,
                    avatar: true,
                    memberCode: true,
                    phone: true,
                    gender: true,
                    status: true,
                    householdId: true,
                },
                take: 20
            });
        }

        return {
            results: members.map(m => ({
                id: m.id,
                firstName: m.firstName,
                lastName: m.lastName,
                avatar: m.avatar,
                memberCode: m.memberCode,
                phone: m.phone ? `***${m.phone.slice(-4)}` : null,
                gender: m.gender,
                householdId: m.householdId,
            })),
            households: householdMembers.map(m => ({
                id: m.id,
                firstName: m.firstName,
                lastName: m.lastName,
                avatar: m.avatar,
                memberCode: m.memberCode,
                phone: m.phone ? `***${m.phone.slice(-4)}` : null,
                gender: m.gender,
                householdId: m.householdId,
            }))
        };
    } catch (error) {
        console.error("Public member search error:", error);
        return { results: [], households: [] };
    }
}

export async function publicCheckIn(memberIds: string[], tenantId: string) {
    "use server";
    if (!memberIds || memberIds.length === 0 || !tenantId) return { success: false, error: "Invalid data" };

    try {
        // Get or create today's service for this tenant
        const event = await getOrCreateTodaysService(tenantId);
        if (!event) return { success: false, error: "Could not find or create today's service" };

        const results: { id: string; name: string; status: string }[] = [];

        for (const memberId of memberIds) {
            const member = await prisma.member.findUnique({
                where: { id: memberId },
                select: { id: true, firstName: true, lastName: true, gender: true, dob: true, status: true, memberCode: true, tenantId: true }
            });
            // Ensure member belongs to this tenant
            if (!member || member.tenantId !== tenantId) continue;

            // Check in (upsert to avoid duplicates)
            await prisma.attendance.upsert({
                where: {
                    eventId_memberId: { eventId: event.id, memberId: member.id }
                },
                create: {
                    eventId: event.id,
                    memberId: member.id,
                    status: "PRESENT",
                    checkInTime: new Date(),
                    metadata: JSON.stringify({ method: "PUBLIC_KIOSK", timestamp: new Date().toISOString() })
                },
                update: {
                    checkInTime: new Date(),
                    metadata: JSON.stringify({ method: "PUBLIC_KIOSK", updated: true, timestamp: new Date().toISOString() })
                }
            });

            // Auto-update service report demographics
            await autoUpdateServiceReport(tenantId, member.id);

            results.push({
                id: member.id,
                name: `${member.firstName} ${member.lastName}`,
                status: "checked_in"
            });
        }

        return {
            success: true,
            checkedIn: results,
            eventName: event.name,
            count: results.length
        };
    } catch (error) {
        console.error("Public check-in error:", error);
        return { success: false, error: "Check-in failed. Please try again." };
    }
}

export async function publicQuickRegister(data: { firstName: string; lastName: string; phone: string; gender?: string; role?: string }, tenantId: string) {
    "use server";
    if (!data.firstName || !data.phone || !tenantId) return { success: false, error: "Missing required fields" };

    try {
        // Check if phone already exists for this tenant
        const existing = await prisma.member.findFirst({
            where: { phone: data.phone, tenantId },
            select: { id: true, firstName: true, lastName: true, memberCode: true }
        });

        if (existing) {
            return { success: true, memberId: existing.id, memberCode: existing.memberCode, isExisting: true };
        }

        // Generate memberCode
        const count = await prisma.member.count({ where: { tenantId } });
        const memberCode = `MEM-${new Date().getFullYear()}-${String(count + 1).padStart(4, "0")}`;

        // Create new member
        const member = await prisma.member.create({
            data: {
                tenantId,
                firstName: data.firstName.trim(),
                lastName: data.lastName.trim(),
                phone: data.phone.trim(),
                gender: data.gender || undefined,
                status: "VISITOR", // Admin sees this for follow-up, member never sees it
                role: data.role || "MEMBER",
                memberCode,
            }
        });

        // Auto check-in to today's service
        const event = await getOrCreateTodaysService(tenantId);
        if (event) {
            await prisma.attendance.create({
                data: {
                    eventId: event.id,
                    memberId: member.id,
                    status: "PRESENT",
                    checkInTime: new Date(),
                    metadata: JSON.stringify({ method: "PUBLIC_KIOSK_REGISTRATION", timestamp: new Date().toISOString() })
                }
            });
            await autoUpdateServiceReport(tenantId, member.id);
        }

        return { success: true, memberId: member.id, memberCode: member.memberCode, isExisting: false };
    } catch (error) {
        console.error("Public quick register error:", error);
        return { success: false, error: "Registration failed. Please try again." };
    }
}

/**
 * Usher Scanner Checkout
 * Directly checks in a member to today's service using their scanned memberId.
 */
export async function usherScanMember(memberPayload: string) {
    const session = await auth();
    if (!session?.user?.tenantId) return { success: false, error: "Unauthorized" };
    const tenantId = session.user.tenantId;

    try {
        const member = await prisma.member.findFirst({
            where: {
                OR: [{ id: memberPayload }, { memberCode: memberPayload }],
                tenantId
            }
        });

        if (!member) return { success: false, error: "Member not found in this tenant" };

        const serviceEvent = await getOrCreateTodaysService(tenantId);
        const res = await recordQRCheckIn(member.id, serviceEvent.id, JSON.stringify({ scanSource: "Usher Scanner" }));
        
        if (res.success && !res.alreadyCheckedIn) {
            await autoUpdateServiceReport(tenantId, member.id);
        }

        return {
            success: true,
            alreadyCheckedIn: res.alreadyCheckedIn,
            memberName: `${member.firstName} ${member.lastName}`,
            eventName: serviceEvent.name
        };
    } catch (e) {
        console.error("Usher scan error:", e);
        return { success: false, error: "Scan processing failed" };
    }
}
