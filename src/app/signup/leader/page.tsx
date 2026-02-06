
"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function LeaderSignupPage() {
    const router = useRouter();

    useEffect(() => {
        router.push('/register-church');
    }, [router]);

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
            <p className="animate-pulse">Redirecting to the new onboarding experience...</p>
        </div>
    );
}
