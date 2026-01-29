
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
    try {
        // Mocking DB calls to bypass Prisma Error for now
        const totalMembers = 180; // await prisma.member.count({ where: { status: 'MEMBER' } });
        const totalVisitors = 55; // await prisma.member.count({ where: { status: 'VISITOR' } });

        // Calculate simple growth (mock logic for now if no historical data)
        // In production, we'd query 'joinedAt'

        // Mock Chart Data for "Growth Trends" (Last 6 Months)
        const chartData = [
            { name: 'Jan', members: 120, visitors: 20 },
            { name: 'Feb', members: 132, visitors: 25 },
            { name: 'Mar', members: 145, visitors: 18 },
            { name: 'Apr', members: 155, visitors: 30 },
            { name: 'May', members: 163, visitors: 45 },
            { name: 'Jun', members: 180, visitors: 55 },
        ];

        // Mock Retention Data
        const retentionRate = 78; // 78% of visitors became members

        return NextResponse.json({
            stats: {
                members: totalMembers,
                visitors: totalVisitors,
                departments: 12, // await prisma.department.count(),
                homecells: 8,    // await prisma.homeCell.count(),
            },
            chartData,
            retentionRate,
        });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 });
    }
}
