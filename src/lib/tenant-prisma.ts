
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

/**
 * Returns a Prisma client instance that automatically scopes all queries to the current tenant.
 * Use this in server actions and server components to ensure data isolation.
 */
export async function getTenantPrisma() {
    const session = await auth();
    const tenantId = (session?.user as any)?.tenantId;

    if (!tenantId) {
        // If no tenant is found in session, we might be in a public area or not logged in.
        // For admin-only areas, we should throw or handle accordingly.
        return prisma;
    }

    return prisma.$extends({
        query: {
            $allModels: {
                async $allOperations({ model, operation, args, query }) {
                    // List of models that should NOT be scoped (e.g., Tenant itself)
                    const globalModels = ['Tenant'];
                    if (globalModels.includes(model)) {
                        return query(args);
                    }

                    const anyArgs = args as any;

                    // Automatically inject tenantId into filters
                    if (['findMany', 'findFirst', 'findUnique', 'count', 'update', 'updateMany', 'delete', 'deleteMany'].includes(operation)) {
                        anyArgs.where = { ...anyArgs.where, tenantId };
                    }

                    // Automatically inject tenantId into creations
                    if (['create', 'createMany'].includes(operation)) {
                        if (operation === 'create') {
                            anyArgs.data = { ...anyArgs.data, tenantId };
                        } else if (operation === 'createMany') {
                            if (Array.isArray(anyArgs.data)) {
                                anyArgs.data = anyArgs.data.map((item: any) => ({ ...item, tenantId }));
                            }
                        }
                    }

                    return query(anyArgs);
                },
            },
        },
    }) as any;
}
