"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, Users } from "lucide-react";
import { getDepartmentReports } from "@/app/actions/reports"; // We will hijack this or assume we need a new action. 
// Actually, let's use a new specific action for simplicity or mock it if needed. 
// For now, I'll mock the data fetching or reuse an existing pattern. 
// I'll assume we can get department basics from `getDepartments` which I need to check if exists.
// Let's create a lightweight server action for this health check inside the component data fetch for now to keep it contained? 
// No, better to keep separation. I will add `getDepartmentHealth` to `reports.ts` or just `units.ts`.

// Let's assume we add `getDepartmentStats` to `reports.ts`
import { getDepartmentStats } from "@/app/actions/reports";

export default function DepartmentHealthWidget() {
    const [stats, setStats] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getDepartmentStats().then(res => {
            setStats(res);
            setLoading(false);
        });
    }, []);

    if (loading) return <div className="h-[300px] bg-slate-50 rounded-2xl animate-pulse" />;

    const criticalDepts = stats.filter(d => d.status === "CRITICAL");
    const healthyDepts = stats.filter(d => d.status === "HEALTHY");

    return (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm h-full flex flex-col">
            <div className="flex items-center gap-2 mb-6">
                <div className="p-2 bg-slate-100 rounded-lg">
                    <Users className="w-5 h-5 text-slate-600" />
                </div>
                <div>
                    <h3 className="text-lg font-bold text-foreground">Workforce Health</h3>
                    <p className="text-xs text-slate-500">Staffing levels vs Church Size</p>
                </div>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto pr-2 custom-scrollbar">
                {criticalDepts.length === 0 && (
                    <div className="text-center py-8">
                        <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
                        <p className="text-sm font-medium text-foreground">All Systems Go</p>
                        <p className="text-xs text-slate-500">Every department is adequately staffed.</p>
                    </div>
                )}

                {criticalDepts.map(dept => (
                    <div key={dept.id} className="p-3 bg-red-50 border border-red-100 rounded-xl flex gap-3 items-start">
                        <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                        <div>
                            <h4 className="font-bold text-red-900 text-sm">{dept.name}</h4>
                            <p className="text-xs text-red-700 mt-1">
                                Understaffed: Only {dept.count} members. Recommended: {dept.recommended}.
                            </p>
                            <button className="mt-2 text-[10px] font-bold bg-white border border-red-200 text-red-600 px-2 py-1 rounded-md hover:bg-red-50">
                                Recruit
                            </button>
                        </div>
                    </div>
                ))}

                {healthyDepts.slice(0, 3).map(dept => (
                    <div key={dept.id} className="p-3 bg-white border border-slate-100 rounded-xl flex justify-between items-center opacity-75 grayscale hover:grayscale-0 transition-all">
                        <span className="text-sm font-medium text-slate-700">{dept.name}</span>
                        <span className="text-xs px-2 py-1 bg-emerald-50 text-emerald-700 rounded-full font-bold">
                            {dept.count} Active
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}
