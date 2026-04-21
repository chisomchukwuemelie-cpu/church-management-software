"use server";

import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";

export async function registerTenant(formData: FormData) {
    const name = formData.get('name') as string;
    const subdomain = formData.get('subdomain') as string;
    const adminName = formData.get('adminName') as string;
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    if (!name || !subdomain || !email || !password) {
        return { error: 'Missing required fields' };
    }

    try {
        // 1. Create Tenant
        const tenant = await prisma.tenant.create({
            data: {
                name,
                subdomain: subdomain.toLowerCase(),
            }
        });

        // 2. Create Admin User for this Tenant
        const passwordHash = await bcrypt.hash(password, 10);
        await prisma.user.create({
            data: {
                name: adminName,
                email,
                passwordHash,
                role: 'ADMIN',
                tenantId: tenant.id,
            }
        });

        // 3. Create initial Settings for this Tenant
        await prisma.settings.create({
            data: {
                tenantId: tenant.id,
                firstName: name,
                lastName: 'Administrator',
                email: email,
            }
        });

        // 4. Create 30-Day Premium Free Trial
        // We look for a PREMIUM plan here, or fallback to any plan just to initialize the record.
        const trialPlan = await prisma.plan.findFirst({
            where: { slug: 'TRIAL' }
        }) || await prisma.plan.findFirst();

        if (trialPlan) {
            const now = new Date();
            const trialEnd = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

            await prisma.subscription.create({
                data: {
                    tenantId: tenant.id,
                    planId: trialPlan.id,
                    status: 'TRIALING',
                    billingCycle: 'TRIAL',
                    trialStartedAt: now,
                    trialEndsAt: trialEnd,
                    currentPeriodStart: now,
                    currentPeriodEnd: trialEnd,
                }
            });
        }

        revalidatePath('/');
        return { success: true };
    } catch (error: any) {
        console.error('Registration failed:', error);
        if (error && typeof error === 'object' && 'code' in error && error.code === 'P2002') {
            return { error: 'Subdomain or Email already exists' };
        }
        return { error: 'Failed to register church. Please try again.' };
    }
}
