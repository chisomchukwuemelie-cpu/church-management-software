"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';

export default function SignupPage() {
    const router = useRouter();

    useEffect(() => {
        // Automatically redirect to the new church registration flow
        router.push('/register-church');
    }, [router]);

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#020617] text-white">
            <div className="text-center">
                <Loader2 className="w-10 h-10 animate-spin text-indigo-500 mx-auto mb-4" />
                <h1 className="text-xl font-bold">Redirecting to Registration...</h1>
                <p className="text-slate-400 text-sm mt-2">Please wait while we send you to the right place.</p>
            </div>
        </div>
    );
}
