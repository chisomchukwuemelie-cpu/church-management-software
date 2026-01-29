"use client";

import { useState } from 'react';
import { Church, Loader2, ArrowRight, ShieldCheck } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { registerAdmin } from '@/app/actions/auth';
import Link from "next/link";

export default function LeaderSignupPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setLoading(true);
        setError('');

        const formData = new FormData(event.currentTarget);

        try {
            const result = await registerAdmin(formData);

            if (result.success) {
                router.push("/login?role=admin");
            } else {
                setError(result.error || "Registration failed");
            }
        } catch (e) {
            setError("An unexpected error occurred");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
                <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-600/20 rounded-full blur-[120px]" />
            </div>

            <div className="relative z-10 w-full max-w-md p-8">
                <div className="text-center mb-10">
                    <div className="inline-flex items-center justify-center p-4 bg-indigo-500/10 rounded-2xl mb-6 shadow-2xl backdrop-blur-sm border border-indigo-500/20">
                        <ShieldCheck size={40} className="text-indigo-400" />
                    </div>
                    <h1 className="text-4xl font-bold tracking-tight mb-2">Lead with Lumina</h1>
                    <p className="text-slate-400">Create your Church Admin account.</p>
                </div>

                <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 p-8 rounded-3xl shadow-2xl">
                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-300 ml-1">Church Name</label>
                            <input name="churchName" type="text" required placeholder="Glory City Church" className="w-full bg-black/20 border border-white/10 rounded-xl p-3.5 text-white focus:border-indigo-500 outline-none transition-all" />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-300 ml-1">First Name</label>
                                <input name="firstName" type="text" required placeholder="Prophet" className="w-full bg-black/20 border border-white/10 rounded-xl p-3.5 text-white focus:border-indigo-500 outline-none transition-all" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-300 ml-1">Last Name</label>
                                <input name="lastName" type="text" required placeholder="James" className="w-full bg-black/20 border border-white/10 rounded-xl p-3.5 text-white focus:border-indigo-500 outline-none transition-all" />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-300 ml-1">Email Address</label>
                            <input name="email" type="email" required placeholder="pastor@church.com" className="w-full bg-black/20 border border-white/10 rounded-xl p-3.5 text-white focus:border-indigo-500 outline-none transition-all" />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-300 ml-1">Password</label>
                            <input name="password" type="password" required placeholder="••••••••" className="w-full bg-black/20 border border-white/10 rounded-xl p-3.5 text-white focus:border-indigo-500 outline-none transition-all" />
                        </div>

                        {error && (
                            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-200 text-sm text-center font-medium animate-in fade-in">
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold p-4 rounded-xl shadow-lg shadow-indigo-600/20 transition-all flex items-center justify-center gap-2 group disabled:opacity-50 mt-2"
                        >
                            {loading ? <Loader2 className="animate-spin" /> : <>Start Launching <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" /></>}
                        </button>

                        <div className="text-center pt-2">
                            <span className="text-slate-400 text-sm">Not a leader? </span>
                            <Link href="/signup" className="text-indigo-400 hover:text-indigo-300 text-sm font-medium transition-colors">Join as Member</Link>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
