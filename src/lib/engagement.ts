import { prisma } from "@/lib/prisma";

export async function calculateEngagementScore(
    memberId: string,
    preloadedData?: any,
    precalculatedServicesCount?: number // Global 60-day count
): Promise<{ score: number; breakdown: any }> {
    const member = preloadedData || await prisma.member.findUnique({
        where: { id: memberId },
        include: {
            attendances: {
                where: {
                    event: {
                        type: "SUNDAY_SERVICE",
                        date: { gte: new Date(new Date().setDate(new Date().getDate() - 60)) }
                    }
                },
                include: { event: true }
            },
            departmentMembers: true,
            homeCell: true,
        }
    });

    if (!member) return { score: 0, breakdown: {} };

    // 1. Attendance Score (Max 60) - Highly weighted
    const sixtyDaysAgo = new Date(new Date().setDate(new Date().getDate() - 60));
    const memberJoinDate = member.joinedAt || member.createdAt;

    // Effective start date for this member's evaluation
    const effectiveStartDate = memberJoinDate > sixtyDaysAgo ? memberJoinDate : sixtyDaysAgo;

    // Calculate how many services occurred AFTER they joined (or 60 days ago)
    const relevantServicesCount = await prisma.event.count({
        where: {
            tenantId: member.tenantId,
            type: "SUNDAY_SERVICE",
            date: { gte: effectiveStartDate, lte: new Date() }
        }
    });

    // Count unique days attended
    const attendanceCount = new Set(
        member.attendances
            .filter((a: any) => new Date(a.event.date) >= effectiveStartDate)
            .map((a: any) => new Date(a.event.date).toDateString())
    ).size;

    const attendanceRate = relevantServicesCount > 0 ? (attendanceCount / relevantServicesCount) : 1; // Default to 1 (Healthy) if no services occurred yet
    const attendanceScore = Math.min(60, Math.round(attendanceRate * 60));

    // 2. Department Score (Max 25)
    let deptScore = 0;
    if (member.departmentMembers.length > 0) {
        deptScore += 15;
        const isLeader = member.departmentMembers.some((dm: any) => dm.role === "LEADER" || dm.role === "ASSISTANT");
        if (isLeader) deptScore += 10;
    }

    // 3. Home Cell Score (Max 15)
    let cellScore = 0;
    if (member.homeCellId) cellScore = 15;

    const totalScore = attendanceScore + deptScore + cellScore;

    return {
        score: totalScore,
        breakdown: {
            attendance: {
                count: attendanceCount,
                total: relevantServicesCount,
                rate: attendanceRate,
                score: attendanceScore,
                effectiveSince: effectiveStartDate
            },
            department: { count: member.departmentMembers.length, score: deptScore },
            homeCell: { joined: !!member.homeCellId, score: cellScore }
        }
    };
}
