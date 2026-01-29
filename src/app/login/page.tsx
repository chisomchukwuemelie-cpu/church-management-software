
'use client';

import { useState } from 'react';
import { Church, Loader2, ArrowRight } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
    const router = useRouter(); // We might use this for client-side redirection after server action if needed, or NextAuth handles it.
    // Actually, with NextAuth v5 client components, we use server actions or fetch API.
    // Since this is a client component, we'll use a server action wrapper or simpler fetch approach for now.
    // To keep it simple and standard without server actions setup yet, let's use signIn from next-auth/react?
    // No, use Server Actions is better for v5. But for speed, let's just make a POST to the callback.

    // Wait, the easiest way in v5 client-side is to use the `next-auth/react` `signIn` but that requires SessionProvider.
    // Let's use a server action designated for login in a separate file actions.ts? 
    // OR just a standard form submission to verify credentials.

    // Let's stick to the simplest flow: A form that calls a server action.
    // We need to create that action. Let's create it inline or in src/app/login/actions.ts

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setLoading(true);
        setError('');

        const formData = new FormData(event.currentTarget);
        const email = formData.get('email') as string;

        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 1500));

        if (!email) {
            setError("Email is required");
            setLoading(false);
            return;
        }

        try {
            // Simulated routing based on email role
            if (email.toLowerCase().includes('admin')) {
                router.push('/admin');
            } else {
                router.push('/app');
            }
        } catch (err) {
            setError("Something went wrong.");
            setLoading(false);
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white relative overflow-hidden">
            {/* Background Effects */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
                <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-violet-600/20 rounded-full blur-[120px]" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-600/20 rounded-full blur-[120px]" />
            </div>

            <div className="relative z-10 w-full max-w-md p-8">
                <div className="text-center mb-10">
                    <div className="inline-flex items-center justify-center p-4 bg-white/5 rounded-2xl mb-6 shadow-2xl backdrop-blur-sm border border-white/10">
                        <Church size={40} className="text-violet-400" />
                    </div>
                    <h1 className="text-4xl font-bold tracking-tight mb-2">Welcome Back</h1>
                    <p className="text-gray-400">Sign in to access your dashboard</p>
                </div>

                <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-8 rounded-3xl shadow-2xl">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-300 ml-1">Email Address</label>
                            <input
                                name="email"
                                type="email"
                                required
                                placeholder="name@example.com"
                                className="w-full bg-black/20 border border-white/10 rounded-xl p-4 text-white placeholder:text-gray-600 focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500 outline-none transition-all"
                            />
                        </div>

                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <label className="text-sm font-medium text-gray-300 ml-1">Password</label>
                                <a href="#" className="text-xs text-violet-400 hover:text-violet-300">Forgot password?</a>
                            </div>
                            <input
                                name="password"
                                type="password"
                                required
                                placeholder="••••••••"
                                className="w-full bg-black/20 border border-white/10 rounded-xl p-4 text-white placeholder:text-gray-600 focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500 outline-none transition-all"
                            />
                        </div>

                        {error && (
                            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-200 text-sm text-center font-medium animate-in fade-in">
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold p-4 rounded-xl shadow-lg shadow-violet-600/20 transition-all active:scale-[0.98] flex items-center justify-center gap-2 group disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? <Loader2 className="animate-spin" /> : <>Sign In <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" /></>}
                        </button>

                        <div className="text-center pt-2">
                            <span className="text-slate-400 text-sm">Don't have an account? </span>
                            <a href="/signup" className="text-violet-400 hover:text-violet-300 text-sm font-medium transition-colors">Sign up</a>
                        </div>
                    </form>
                </div>

                <p className="text-center text-gray-600 text-sm mt-8">
                    Powered by Lumina Church OS
                </p>
            </div>
        </div>
    );
}
