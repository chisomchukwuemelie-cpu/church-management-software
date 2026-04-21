import { getDashboardData } from "@/app/actions/dashboard";
import DashboardClient from "./DashboardClient";
import DashboardSkeleton from "@/components/admin/dashboard/DashboardSkeleton";
import { Suspense } from "react";

export const metadata = {
    title: "Admin Dashboard | Rhema Suite"
};

export default async function AdminDashboardPage() {
    const data = await getDashboardData();
    
    if ('error' in data) {
        return (
            <div className="p-8 min-h-screen flex flex-col items-center justify-center bg-[#020617] gap-4">
                <p className="text-slate-400 text-lg font-medium">Couldn't load your dashboard.</p>
                <p className="text-slate-600 text-sm">Please sign in again.</p>
            </div>
        );
    }

    return (
        <Suspense fallback={<DashboardSkeleton />}>
            <DashboardClient initialData={data} />
        </Suspense>
    );
}
