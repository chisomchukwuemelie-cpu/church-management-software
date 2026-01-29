import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { date, serviceType, menCount, womenCount, childrenCount, firstTimers, secondTimers, newConverts, notes } = body;

        const totalAttendance = (parseInt(menCount) || 0) + (parseInt(womenCount) || 0) + (parseInt(childrenCount) || 0);

        const report = await prisma.serviceReport.create({
            data: {
                date: new Date(date),
                serviceType,
                menCount: parseInt(menCount) || 0,
                womenCount: parseInt(womenCount) || 0,
                childrenCount: parseInt(childrenCount) || 0,
                totalAttendance,
                firstTimers: parseInt(firstTimers) || 0,
                secondTimers: parseInt(secondTimers) || 0,
                newConverts: parseInt(newConverts) || 0,
                notes
            }
        });

        return NextResponse.json(report);
    } catch (error) {
        console.error("Error creating report:", error);
        return NextResponse.json({ error: 'Failed to create report' }, { status: 500 });
    }
}

export async function GET(req: Request) {
    try {
        const reports = await prisma.serviceReport.findMany({
            orderBy: { date: 'desc' }
        });

        // Calculate Aggregates
        const totalReports = reports.length;
        const totalAttendance = reports.reduce((sum, r) => sum + r.totalAttendance, 0);
        const avgAttendance = totalReports > 0 ? Math.round(totalAttendance / totalReports) : 0;
        const totalFirstTimers = reports.reduce((sum, r) => sum + r.firstTimers, 0);
        const totalNewConverts = reports.reduce((sum, r) => sum + r.newConverts, 0);

        const aggregates = {
            totalAttendance,
            avgAttendance,
            firstTimers: totalFirstTimers,
            newConverts: totalNewConverts
        };

        return NextResponse.json({ reports, aggregates });
    } catch (error) {
        console.error("Error fetching reports:", error);
        return NextResponse.json({ error: 'Failed to fetch reports' }, { status: 500 });
    }
}
