
'use server';

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

async function ensureSuperAdmin() {
    const session = await auth();
    if ((session?.user as any)?.role !== 'SUPER_ADMIN') {
        throw new Error('Unauthorized');
    }
}

export async function getPlatformStats() {
    await ensureSuperAdmin();

    try {
        const stats = await Promise.all([
            prisma.tenant.count(),
            prisma.user.count(),
            prisma.member.count(),
            prisma.subscription.aggregate({
                _count: { id: true }
            }),
            prisma.subscription.count({
                where: { status: 'ACTIVE' }
            })
        ]);

        const tenants = await prisma.tenant.findMany({
            include: {
                subscription: {
                    include: { plan: true }
                },
                _count: {
                    select: {
                        members: true,
                        users: true
                    }
                }
            },
            orderBy: { createdAt: 'desc' },
            take: 5
        });

        return {
            totalTenants: stats[0],
            totalUsers: stats[1],
            totalMembers: stats[2],
            activeSubscriptions: stats[4],
            recentTenants: tenants
        };
    } catch (error) {
        console.error('Super Admin Stats Error:', error);
        return null;
    }
}

export async function getAllTenants() {
    await ensureSuperAdmin();

    return prisma.tenant.findMany({
        include: {
            subscription: {
                include: { plan: true }
            },
            _count: {
                select: {
                    members: true,
                    users: true,
                    events: true
                }
            }
        },
        orderBy: { createdAt: 'desc' }
    });
}
