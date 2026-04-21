export default function Loading() {
    return (
        <div className="space-y-8 pb-32 animate-in fade-in duration-1000 max-w-2xl mx-auto px-6 pt-6">
            {/* Header Skeleton */}
            <div className="flex justify-between items-center mb-6">
                <div className="flex flex-col gap-2">
                    <div className="h-4 w-32 bg-slate-200 dark:bg-slate-800 rounded animate-pulse" />
                    <div className="h-8 w-48 bg-slate-200 dark:bg-slate-800 rounded-lg animate-pulse" />
                </div>
                <div className="w-12 h-12 rounded-full bg-slate-200 dark:bg-slate-800 animate-pulse" />
            </div>

            {/* Membership Card Skeleton */}
            <div className="w-full aspect-[1.586/1] bg-slate-200 dark:bg-slate-800 rounded-3xl animate-pulse" />

            {/* Growth Path Skeleton */}
            <div className="space-y-4 pt-4">
                <div className="h-5 w-40 bg-slate-200 dark:bg-slate-800 rounded animate-pulse" />
                <div className="flex gap-4 overflow-hidden">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="min-w-[140px] h-32 bg-slate-200 dark:bg-slate-800 rounded-2xl animate-pulse shrink-0" />
                    ))}
                </div>
            </div>

            {/* Quick Actions Grid Skeleton */}
            <div className="grid grid-cols-2 gap-4 pt-4">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                    <div key={i} className="h-36 bg-slate-200 dark:bg-slate-900/40 border border-slate-100 dark:border-white/5 rounded-[2rem] animate-pulse" />
                ))}
            </div>
            
            {/* Devotional Card Skeleton */}
            <div className="h-48 bg-slate-200 dark:bg-slate-900/40 border border-slate-100 dark:border-white/5 rounded-[2.5rem] mt-8 animate-pulse" />
        </div>
    );
}
