
import { prisma } from "@/lib/prisma";

export class FinanceService {
    static async getFinancialSummary(tenantId: string, startDate: Date, endDate: Date) {
        const transactions = await prisma.transaction.findMany({
            where: {
                tenantId,
                date: { gte: startDate, lte: endDate },
                status: "COMPLETED"
            }
        });

        const income = transactions
            .filter(t => t.category === "INCOME")
            .reduce((sum, t) => sum + t.amount, 0);

        const expense = transactions
            .filter(t => t.category === "EXPENSE")
            .reduce((sum, t) => sum + t.amount, 0);

        return {
            income,
            expense,
            netIncome: income - expense
        };
    }

    static async getFundHealth(tenantId: string) {
        // Logic for goal-driven fund health moved here
        return [];
    }
}
