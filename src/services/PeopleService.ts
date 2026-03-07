
import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";

export class PeopleService {
    static async getPeople({
        tenantId,
        page = 1,
        limit = 10,
        search = "",
        filters = {},
        sort = "name_asc"
    }: {
        tenantId: string;
        page?: number;
        limit?: number;
        search?: string;
        filters?: {
            status?: string[];
            gender?: string[];
            category?: string[]; // PASTORS, LEADERS, WORKERS
            hasEmail?: boolean;
        };
        sort?: string;
    }) {
        const skip = (page - 1) * limit;

        const where: Prisma.MemberWhereInput = {
            tenantId,
            OR: search ? [
                { firstName: { contains: search, mode: 'insensitive' } },
                { lastName: { contains: search, mode: 'insensitive' } },
                { email: { contains: search, mode: 'insensitive' } },
                { phone: { contains: search, mode: 'insensitive' } },
            ] : undefined,
        };

        if (filters.status && filters.status.length > 0) {
            where.status = { in: filters.status };
        }

        if (filters.gender && filters.gender.length > 0) {
            where.gender = { in: filters.gender };
        }

        if (filters.category && filters.category.length > 0) {
            const categoryConditions: Prisma.MemberWhereInput[] = [];

            if (filters.category.includes("PASTORS")) {
                categoryConditions.push({
                    OR: [
                        { title: { contains: 'pastor', mode: 'insensitive' } },
                        { title: { contains: 'minister', mode: 'insensitive' } }
                    ]
                });
            }

            if (filters.category.includes("LEADERS")) {
                categoryConditions.push({ isVIP: true });
            }

            if (filters.category.includes("WORKERS")) {
                categoryConditions.push({
                    departmentMembers: { some: {} }
                });
            }

            if (categoryConditions.length > 0) {
                where.AND = [
                    ...(where.AND ? (Array.isArray(where.AND) ? where.AND : [where.AND]) : []),
                    { OR: categoryConditions }
                ];
            }
        }

        if (filters.hasEmail) {
            where.email = { not: null };
        }

        let orderBy: Prisma.MemberOrderByWithRelationInput = { firstName: "asc" };
        switch (sort) {
            case "name_desc": orderBy = { firstName: "desc" }; break;
            case "newest": orderBy = { joinedAt: "desc" }; break;
            case "oldest": orderBy = { joinedAt: "asc" }; break;
        }

        const [members, total] = await Promise.all([
            prisma.member.findMany({
                where,
                skip,
                take: limit,
                orderBy,
                include: {
                    household: true,
                    _count: {
                        select: {
                            attendances: true,
                            notes: true,
                        }
                    }
                }
            }),
            prisma.member.count({ where })
        ]);

        return { members, total };
    }

    static async getMemberById(tenantId: string, memberId: string) {
        return await prisma.member.findUnique({
            where: { id: memberId, tenantId },
            include: {
                household: true,
                attendances: {
                    orderBy: { event: { date: 'desc' } },
                    take: 5
                },
                notes: {
                    orderBy: { createdAt: 'desc' }
                }
            }
        });
    }
}
