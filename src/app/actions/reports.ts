"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";

// DEPARTMENT REPORTS
export async function getDepartmentReports(departmentId?: string) {
    const session = await auth();
    if (!session) return [];

    const where: any = {
        tenantId: session.user.tenantId
    };

    if (departmentId) {
        where.departmentId = departmentId;
    }

    return await prisma.departmentReport.findMany({
        where,
        include: {
            department: true
        },
        orderBy: { date: "desc" }
    });
}

export async function createDepartmentReport(data: {
    departmentId: string;
    title: string;
    content: string;
    metrics?: Record<string, any>; // JSON
    authorId?: string;
}) {
    const session = await auth();
    if (!session) return { success: false, error: "Unauthorized" };

    // Verify department belongs to tenant
    const dept = await prisma.department.findFirst({
        where: {
            id: data.departmentId,
            tenantId: session.user.tenantId
        }
    });

    if (!dept) return { success: false, error: "Department not found or access denied" };

    try {
        await prisma.departmentReport.create({
            data: {
                departmentId: data.departmentId,
                title: data.title,
                content: data.content,
                metrics: data.metrics ? JSON.stringify(data.metrics) : null,
                authorId: data.authorId
            }
        });
        revalidatePath("/reports");
        revalidatePath("/admin/units");
        return { success: true };
    } catch (e) {
        return { success: false, error: "Failed to submit report" };
    }
}

// MEETING REPORTS
export async function getMeetingReports(eventId?: string) {
    const session = await auth();
    if (!session) return [];

    const where: any = {
        event: {
            tenantId: session.user.tenantId
        }
    };

    if (eventId) {
        where.eventId = eventId;
    }

    return await prisma.meetingReport.findMany({
        where,
        include: {
            event: true
        },
        orderBy: { createdAt: "desc" }
    });
}

export async function createMeetingReport(data: {
    eventId: string;
    summary: string;
    attendanceCount: number;
    decisions?: string;
    actionItems?: string;
}) {
    const session = await auth();
    if (!session) return { success: false, error: "Unauthorized" };

    // Verify event belongs to tenant
    const event = await prisma.event.findFirst({
        where: {
            id: data.eventId,
            tenantId: session.user.tenantId
        }
    });

    if (!event) return { success: false, error: "Event not found or access denied" };
    try {
        await prisma.meetingReport.create({
            data: {
                eventId: data.eventId,
                summary: data.summary,
                attendanceCount: data.attendanceCount,
                decisions: data.decisions,
                actionItems: data.actionItems
            }
        });
        revalidatePath("/events");
        revalidatePath("/reports");
        return { success: true };
    } catch (e) {
        return { success: false, error: "Failed to submit meeting report" };
    }
}

// FOLLOW UPS
export async function getPendingFollowUps() {
    const session = await auth();
    if (!session) return [];

    return await prisma.followUp.findMany({
        where: {
            status: "PENDING",
            member: {
                tenantId: session.user.tenantId
            }
        },
        include: {
            member: true
        },
        orderBy: { scheduledFor: "asc" }
    });
}

export async function createFollowUp(data: {
    memberId: string;
    type: string;
    notes?: string;
    scheduledFor?: Date;
    assignedToId?: string;
}) {
    const session = await auth();
    if (!session) return { success: false, error: "Unauthorized" };

    // Verify member belongs to tenant
    const member = await prisma.member.findFirst({
        where: {
            id: data.memberId,
            tenantId: session.user.tenantId
        }
    });
    if (!member) return { success: false, error: "Member not found" };
    try {
        await prisma.followUp.create({
            data: {
                memberId: data.memberId,
                type: data.type,
                notes: data.notes,
                scheduledFor: data.scheduledFor,
                assignedToId: data.assignedToId,
                status: "PENDING"
            }
        });
        revalidatePath("/admin/people");
        return { success: true };
    } catch (e) {
        return { success: false, error: "Failed to schedule follow up" };
    }
}

// SERVICE REPORTS
export async function getServiceReports(serviceType?: string, period: 'year' | 'quarter' | 'all' = 'year') {
    const session = await auth();
    if (!session) return [];

    const where: any = {
        tenantId: session.user.tenantId
    };

    if (serviceType && serviceType !== 'all') {
        where.serviceType = serviceType;
    }

    // Date Filtering
    if (period !== 'all') {
        const startDate = new Date();
        if (period === 'quarter') {
            startDate.setMonth(startDate.getMonth() - 3);
        } else {
            startDate.setFullYear(startDate.getFullYear() - 1);
        }
        where.date = { gte: startDate };
    }

    return await prisma.serviceReport.findMany({
        where,
        orderBy: { date: "desc" },
        // Remove strict limit to allow full visibility within period, but cap at 100 for sanity
        take: 100
    });
}

export async function getLatestServiceReport() {
    const session = await auth();
    if (!session) return null;

    return await prisma.serviceReport.findFirst({
        where: {
            tenantId: session.user.tenantId
        },
        orderBy: { createdAt: "desc" }
    });
}

export async function createServiceReport(data: {
    date: Date;
    serviceType: string;
    menCount: number;
    womenCount: number;
    teenagersCount: number;
    childrenCount: number;
    firstTimers: number;
    secondTimers: number;
    newConverts: number;
    notes?: string;
    preacher?: string;
    topic?: string;
    serviceStart?: string;
    serviceEnd?: string;
    financeBreakdown?: any;
}) {
    const session = await auth();
    if (!session) return { success: false, error: "Unauthorized" };

    try {
        const totalAttendance = data.menCount + data.womenCount + data.teenagersCount + data.childrenCount;

        // Convert time strings to Date objects relative to the report date
        let start: Date | undefined;
        let end: Date | undefined;

        if (data.serviceStart) {
            start = new Date(data.date);
            const [sh, sm] = data.serviceStart.split(':');
            start.setHours(parseInt(sh), parseInt(sm));
        }

        if (data.serviceEnd) {
            end = new Date(data.date);
            const [eh, em] = data.serviceEnd.split(':');
            end.setHours(parseInt(eh), parseInt(em));
        }

        const result = await prisma.serviceReport.create({
            data: {
                date: data.date,
                serviceType: data.serviceType,
                menCount: data.menCount,
                womenCount: data.womenCount,
                teenagersCount: data.teenagersCount,
                childrenCount: data.childrenCount,
                totalAttendance,
                firstTimers: data.firstTimers,
                secondTimers: data.secondTimers,
                newConverts: data.newConverts,
                notes: data.notes,
                preacher: data.preacher,
                topic: data.topic,
                serviceStart: start,
                serviceEnd: end,
                financeBreakdown: data.financeBreakdown ? JSON.stringify(data.financeBreakdown) : null,
                tenantId: session.user.tenantId
            }
        });


        revalidatePath("/admin/reports");
        revalidatePath("/admin");
        return { success: true };
    } catch (e: any) {
        console.error("FAILED TO CREATE SERVICE REPORT:", e);
        return { success: false, error: e.message || "Failed to create service report" };
    }
}

export async function getServiceReportById(id: string) {
    const session = await auth();
    if (!session?.user?.tenantId) return null;

    return await prisma.serviceReport.findUnique({
        where: {
            id,
            tenantId: session.user.tenantId
        }
    });
}

export async function importAttendance(items: { name: string; date: string }[]) {
    const session = await auth();
    if (!session) return { success: false, error: "Unauthorized" };

    try {
        let matchedCount = 0;
        const tenantId = session.user.tenantId;

        // Group items by date to minimize event/report lookups
        const dateGroups: Record<string, string[]> = {};
        items.forEach(item => {
            const dateStr = new Date(item.date).toISOString().split('T')[0];
            if (!dateGroups[dateStr]) dateGroups[dateStr] = [];
            dateGroups[dateStr].push(item.name.trim());
        });

        for (const [dateStr, names] of Object.entries(dateGroups)) {
            const dateObj = new Date(dateStr);

            // 1. Find or Create Event
            let event = await prisma.event.findFirst({
                where: {
                    tenantId,
                    date: dateObj,
                    type: "SUNDAY_SERVICE"
                }
            });

            if (!event) {
                event = await prisma.event.create({
                    data: {
                        name: `Sunday Service - ${dateStr}`,
                        type: "SUNDAY_SERVICE",
                        date: dateObj,
                        tenantId,
                        status: "APPROVED"
                    }
                });
            }

            // 2. Find or Create ServiceReport
            let report = await prisma.serviceReport.findFirst({
                where: { tenantId, date: dateObj }
            });

            if (!report) {
                report = await prisma.serviceReport.create({
                    data: {
                        date: dateObj,
                        serviceType: "SUNDAY_SERVICE",
                        tenantId,
                        totalAttendance: 0
                    }
                });
            }

            // 3. Process Names
            for (const name of names) {
                const parts = name.split(/\s+/);
                const firstName = parts[0];
                const lastName = parts.slice(1).join(" ");

                const member = await prisma.member.findFirst({
                    where: {
                        tenantId,
                        OR: [
                            {
                                AND: [
                                    { firstName: { contains: firstName } },
                                    { lastName: { contains: lastName } }
                                ]
                            },
                            {
                                email: { contains: name }
                            }
                        ]
                    }
                });

                if (member) {
                    // Create Attendance Record
                    const existing = await prisma.attendance.findUnique({
                        where: {
                            eventId_memberId: {
                                eventId: event.id,
                                memberId: member.id
                            }
                        }
                    });

                    if (!existing) {
                        await prisma.attendance.create({
                            data: {
                                eventId: event.id,
                                memberId: member.id,
                                status: "PRESENT"
                            }
                        });

                        // Intelligence: Update Report aggregates ONLY if they are currently 0 
                        // or if we want the "Names" to drive the counts.
                        // If the user already set totalAttendance to 150, we don't want to increment it to 151
                        // unless we are sure this person wasn't part of the 150.

                        // Current Logic: Only increment if the bulk counts are lower than matched names
                        const currentRefreshedReport = await prisma.serviceReport.findUnique({ where: { id: report.id } });
                        const matchedCountForThisReport = await prisma.attendance.count({
                            where: { eventId: event.id }
                        });

                        if (currentRefreshedReport && currentRefreshedReport.totalAttendance < matchedCountForThisReport) {
                            const updateData: any = { totalAttendance: matchedCountForThisReport };

                            // We don't increment, we SET to ensure accuracy
                            const maleCount = await prisma.attendance.count({
                                where: { eventId: event.id, member: { gender: "MALE" } }
                            });
                            const femaleCount = await prisma.attendance.count({
                                where: { eventId: event.id, member: { gender: "FEMALE" } }
                            });

                            if (maleCount > currentRefreshedReport.menCount) updateData.menCount = maleCount;
                            if (femaleCount > currentRefreshedReport.womenCount) updateData.womenCount = femaleCount;

                            await prisma.serviceReport.update({
                                where: { id: report.id },
                                data: updateData
                            });
                        }

                        matchedCount++;
                    }
                }
            }
        }

        revalidatePath("/admin/reports");
        revalidatePath("/admin/analytics");
        return { success: true, count: matchedCount };
    } catch (error) {
        console.error("Bulk attendance import error:", error);
        return { success: false, error: "Failed to process attendance" };
    }
}

export async function getAttendanceStats(period: 'year' | 'quarter' | 'all' = 'year', serviceType?: string) {
    const session = await auth();
    if (!session) return { monthly: [], weeklyGrowth: 0, currentTotal: 0 };

    const tenantId = session.user.tenantId;

    const where: any = {
        tenantId,
    };

    // Determine Date Range
    if (period !== 'all') {
        const startDate = new Date();
        if (period === 'quarter') {
            startDate.setMonth(startDate.getMonth() - 3); // Last 3 months for quarter view
        } else {
            startDate.setFullYear(startDate.getFullYear() - 1); // Last 12 months for year view
        }
        where.date = { gte: startDate };
    }

    if (serviceType && serviceType !== 'all') {
        where.serviceType = serviceType;
    }

    const reports = await prisma.serviceReport.findMany({
        where,
        orderBy: { date: "asc" }
    });

    if (reports.length === 0) return { monthly: [], weeklyGrowth: 0, currentTotal: 0 };

    // 1. Calculate Monthly Averages
    const monthlyGroups: Record<string, { total: number; count: number; men: number; women: number; teenagers: number; children: number }> = {};

    reports.forEach(r => {
        const monthKey = r.date.toLocaleString('default', { month: 'short', year: 'numeric' }); // e.g., "Jan 2024"
        if (!monthlyGroups[monthKey]) {
            monthlyGroups[monthKey] = { total: 0, count: 0, men: 0, women: 0, teenagers: 0, children: 0 };
        }
        monthlyGroups[monthKey].total += r.totalAttendance;
        monthlyGroups[monthKey].men += r.menCount;
        monthlyGroups[monthKey].women += r.womenCount;
        monthlyGroups[monthKey].teenagers += (r as any).teenagersCount || 0;
        monthlyGroups[monthKey].children += r.childrenCount;
        monthlyGroups[monthKey].count += 1;
    });

    const monthlyData = Object.entries(monthlyGroups).map(([month, data]) => ({
        month,
        avgTotal: Math.round(data.total / data.count),
        avgMen: Math.round(data.men / data.count),
        avgWomen: Math.round(data.women / data.count),
        avgTeenagers: Math.round(data.teenagers / data.count),
        avgChildren: Math.round(data.children / data.count)
    }));

    // 3. Sunday vs Midweek Comparison
    const comparisonGroups: Record<string, { sunday: number; midweek: number; sundayCount: number; midweekCount: number }> = {};

    reports.forEach(r => {
        const monthKey = r.date.toLocaleString('default', { month: 'short', year: 'numeric' });
        if (!comparisonGroups[monthKey]) {
            comparisonGroups[monthKey] = { sunday: 0, midweek: 0, sundayCount: 0, midweekCount: 0 };
        }
        if (r.serviceType === "SUNDAY_SERVICE") {
            comparisonGroups[monthKey].sunday += r.totalAttendance;
            comparisonGroups[monthKey].sundayCount++;
        } else {
            comparisonGroups[monthKey].midweek += r.totalAttendance;
            comparisonGroups[monthKey].midweekCount++;
        }
    });

    const comparisonData = Object.entries(comparisonGroups).map(([month, data]) => ({
        month,
        sunday: data.sundayCount > 0 ? Math.round(data.sunday / data.sundayCount) : 0,
        midweek: data.midweekCount > 0 ? Math.round(data.midweek / data.midweekCount) : 0
    }));

    // 4. Calculate Weekly Growth
    let weeklyGrowth = 0;
    let currentTotal = 0;

    if (reports.length >= 1) {
        const last = reports[reports.length - 1];
        currentTotal = last.totalAttendance;

        if (reports.length >= 2) {
            const prev = reports[reports.length - 2];
            if (prev.totalAttendance > 0) {
                weeklyGrowth = ((last.totalAttendance - prev.totalAttendance) / prev.totalAttendance) * 100;
            }
        }
    }

    return {
        monthly: monthlyData,
        sundayVsMidweek: comparisonData,
        weeklyGrowth,
        currentTotal
    };
}

export async function getRetentionStats() {
    const session = await auth();
    if (!session?.user?.tenantId) return null;
    const tenantId = session.user.tenantId;

    const threeMonthsAgo = new Date();
    threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);

    // 1. Total First Timers (Last 3 Months)
    const reports = await prisma.serviceReport.findMany({
        where: {
            tenantId,
            date: { gte: threeMonthsAgo },
            serviceType: "SUNDAY_SERVICE"
        },
        select: { firstTimers: true, secondTimers: true }
    });

    const totalFirstTimers = reports.reduce((sum, r) => sum + r.firstTimers, 0);
    const totalSecondTimers = reports.reduce((sum, r) => sum + r.secondTimers, 0);

    // 2. New Converts / Members (Joined in Last 3 Months)
    const newMembers = await prisma.member.count({
        where: {
            tenantId,
            joinedAt: { gte: threeMonthsAgo },
            status: { in: ["MEMBER", "REGULAR"] }
        }
    });

    return {
        visitors: totalFirstTimers,
        retained: totalSecondTimers,
        converted: newMembers,
        period: "Last 90 Days"
    };
}

export async function getDepartmentStats() {
    const session = await auth();
    if (!session?.user?.tenantId) return [];

    const tenantId = session.user.tenantId;

    // Get active member count to calculate ratios
    const totalMembers = await prisma.member.count({ where: { tenantId, status: "ACTIVE" } });

    const departments = await prisma.department.findMany({
        where: { tenantId },
        include: {
            _count: {
                select: { members: true }
            }
        }
    });

    return departments.map(d => {
        const count = d._count.members;
        // Simple logic: If dept has < 5% of church population (or < 2 members), it's critical
        // This is arbitrary but effective for a demo.
        const threshold = Math.max(2, Math.round(totalMembers * 0.05));
        const status = count < threshold ? "CRITICAL" : "HEALTHY";

        return {
            id: d.id,
            name: d.name,
            count,
            recommended: threshold,
            status
        };
    });
}
