"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

async function ensureSuperAdmin() {
    const session = await auth();
    if ((session?.user as any)?.role !== 'SUPER_ADMIN') {
        console.error("Access Denied: User role is " + (session?.user as any)?.role);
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

        const totalRevenue = (await prisma.subscription.findMany({
            where: { status: 'ACTIVE' },
            include: { plan: true }
        })).reduce((sum, sub) => {
            return sum + Number(sub.plan?.price ?? 0);
        }, 0);

        return {
            totalTenants: stats[0] || 0,
            totalUsers: stats[1] || 0,
            totalMembers: stats[2] || 0,
            activeSubscriptions: stats[4] || 0,
            totalRevenue: totalRevenue || 0,
            recentTenants: tenants || []
        };
    } catch (error) {
        console.error('Super Admin Stats Error:', error);
        return {
            totalTenants: 0,
            totalUsers: 0,
            totalMembers: 0,
            activeSubscriptions: 0,
            totalRevenue: 0,
            recentTenants: []
        };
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

export async function getBillingDashboardStats() {
    await ensureSuperAdmin();

    const subscriptions = await prisma.subscription.findMany({
        include: {
            plan: true,
            tenant: {
                select: { name: true, subdomain: true }
            }
        }
    });

    const activeMRR = subscriptions
        .filter(s => s.status === "ACTIVE" && String(s.plan?.billingCycle) === "MONTHLY")
        .reduce((sum, s) => sum + Number(s.plan.price), 0);
        
    const activeARR = subscriptions
        .filter(s => s.status === "ACTIVE" && String(s.plan?.billingCycle) === "ANNUAL")
        .reduce((sum, s) => sum + Number(s.plan.price), 0);

    const activeTrials = subscriptions.filter(s => s.status === "TRIALING").length;
    const expiredSubs = subscriptions.filter(s => s.status === "EXPIRED").length;
    const activePaid = subscriptions.filter(s => s.status === "ACTIVE").length;

    // Last 10 invoices for recent activity
    const recentInvoices = await prisma.invoice.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: {
            tenant: { select: { name: true } },
            plan: { select: { name: true } }
        }
    });

    return {
        mrr: activeMRR + (activeARR / 12),
        arr: (activeMRR * 12) + activeARR,
        activeTrials,
        expiredSubs,
        activePaid,
        recentInvoices,
        subscriptions
    };
}
