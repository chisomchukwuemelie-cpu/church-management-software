import { prisma } from "@/lib/prisma";

export async function calculateEngagementScore(memberId: string): Promise<{ score: number; breakdown: any }> {
    const member = await prisma.member.findUnique({
        where: { id: memberId },
        include: {
            attendances: {
                where: {
                    event: {
                        type: "SUNDAY_SERVICE",
                        date: {
                            gte: new Date(new Date().setDate(new Date().getDate() - 60)) // Last 60 days
                        }
                    }
                }
            },
            departmentMembers: true,
            homeCell: true,
        }
    });

    if (!member) return { score: 0, breakdown: {} };

    // 1. Attendance Score (Max 50)
    // Based on last 8 weeks (approx 60 days). Expect 8 services.
    const recentServices = await prisma.event.count({
        where: {
            tenantId: member.tenantId,
            type: "SUNDAY_SERVICE",
            date: {
                gte: new Date(new Date().setDate(new Date().getDate() - 60)),
                lte: new Date()
            }
        }
    });

    const attendanceCount = member.attendances.length;
    // Avoid division by zero if no services held
    const attendanceRate = recentServices > 0 ? (attendanceCount / recentServices) : 0;
    const attendanceScore = Math.min(50, Math.round(attendanceRate * 50));

    // 2. Department Score (Max 30)
    // Member of at least one dept = 20
    // Has a leadership role = +10
    let deptScore = 0;
    if (member.departmentMembers.length > 0) {
        deptScore += 20;
        const isLeader = member.departmentMembers.some(dm => dm.role === "LEADER" || dm.role === "ASSISTANT");
        if (isLeader) deptScore += 10;
    }

    // 3. Home Cell Score (Max 20)
    // Belongs to a cell = 20
    let cellScore = 0;
    if (member.homeCellId) {
        cellScore = 20;
    }

    const totalScore = attendanceScore + deptScore + cellScore;

    return {
        score: totalScore,
        breakdown: {
            attendance: { count: attendanceCount, total: recentServices, score: attendanceScore },
            department: { count: member.departmentMembers.length, score: deptScore },
            homeCell: { joined: !!member.homeCellId, score: cellScore }
        }
    };
}
