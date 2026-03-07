
import { prisma } from "@/lib/prisma";
import { subDays } from "date-fns";

export class MemberService {
    static async getMemberStats(tenantId: string, startDate: Date, endDate: Date) {
        const total = await prisma.member.count({
            where: {
                tenantId,
                status: { not: "ARCHIVED" }
            }
        });

        const newMembers = await prisma.member.count({
            where: {
                tenantId,
                joinedAt: { gte: startDate, lte: endDate }
            }
        });

        return {
            total,
            new: newMembers,
            growthRate: total > 0 ? ((newMembers / total) * 100).toFixed(1) : "0"
        };
    }

    static async calculateEngagementScore(member: any, sixtyDaysAgo: Date, recentServices: number) {
        // Tenure-Aware Logic: Only evaluate against services held AFTER join date
        const joinDate = new Date(member.joinedAt);
        const evaluationStartDate = joinDate > sixtyDaysAgo ? joinDate : sixtyDaysAgo;

        // Implementation details from original action merged here
        const attendanceCount = new Set(
            member.attendances
                .filter((a: any) => new Date(a.event.date) >= evaluationStartDate)
                .map((a: any) => new Date(a.event.date).toDateString())
        ).size;

        const attendanceRate = recentServices > 0 ? (attendanceCount / recentServices) : 0;
        const involvementScore = (member.departmentMembers.length > 0 ? 30 : 0) + (member.homeCell ? 20 : 0);

        return Math.min(100, Math.round((attendanceRate * 50) + involvementScore));
    }

    static async getAtRiskMembers(tenantId: string) {
        const sixtyDaysAgo = subDays(new Date(), 60);

        // Logical chunking and batch processing logic moved here...
        // (Simplified for now, will expand during action refactor)
        return [];
    }
}
