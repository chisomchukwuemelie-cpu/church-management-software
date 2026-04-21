export default function AdminLoading() {
    return (
        <div className="flex flex-col items-center justify-center p-24 w-full h-full animate-in fade-in duration-700">
            <div className="relative flex items-center justify-center">
                {/* Outer rotating ring */}
                <div className="absolute w-16 h-16 border-4 border-slate-100 dark:border-slate-800 rounded-full"></div>
                {/* Inner active ring */}
                <div className="absolute w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                {/* Center pulse */}
                <div className="w-6 h-6 bg-primary/20 dark:bg-primary/40 rounded-full animate-pulse"></div>
            </div>
            <p className="mt-6 text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest animate-pulse">
                Loading Data
            </p>
        </div>
    );
}
