export default function SuperAdminLoading() {
    return (
        <div className="p-8 space-y-8 animate-in fade-in duration-500 w-full">
            {/* Header Skeleton */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-slate-200 dark:bg-slate-800 rounded-2xl animate-pulse" />
                    <div className="flex flex-col gap-2">
                        <div className="h-8 w-64 bg-slate-200 dark:bg-slate-800 rounded-lg animate-pulse" />
                        <div className="h-4 w-48 bg-slate-200 dark:bg-slate-800 rounded animate-pulse" />
                    </div>
                </div>
                <div className="flex gap-3">
                    <div className="h-10 w-40 bg-slate-200 dark:bg-slate-800 rounded-xl animate-pulse" />
                </div>
            </div>

            {/* High-level Tenant Stats Skeleton */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[1, 2, 3].map((i) => (
                    <div key={i} className="h-32 bg-white dark:bg-slate-900 border border-slate-100 dark:border-white/5 rounded-3xl animate-pulse" />
                ))}
            </div>

            {/* List Skeleton */}
            <div className="h-[500px] w-full bg-white dark:bg-slate-900 border border-slate-100 dark:border-white/5 rounded-3xl animate-pulse mt-8" />
        </div>
    );
}
