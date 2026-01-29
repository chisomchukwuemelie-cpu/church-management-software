import { analyzeVisitorJourney, getGrowthAnalytics } from "@/app/actions/analytics";
import { getChurchHealthKPIs } from "@/app/actions/kpi";
import ReportsDashboard from "@/components/reports/ReportsDashboard";
import { Suspense } from "react";
import { Loader2 } from "lucide-react";

export const dynamic = "force-dynamic"; // Ensure fresh data on every request

export default async function ReportsPage() {
    // Parallel data fetching for performance
    const [growthData, visitorData, kpiData] = await Promise.all([
        getGrowthAnalytics("MONTHLY"),
        analyzeVisitorJourney(),
        getChurchHealthKPIs("MONTHLY")
    ]);

    return (
        <div className="h-full p-6 space-y-6 overflow-y-auto">
            <Suspense fallback={<div className="flex justify-center items-center h-96"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>}>
                <ReportsDashboard
                    growthData={growthData}
                    visitorData={visitorData}
                    kpiData={kpiData}
                />
            </Suspense>
        </div>
    );
}
