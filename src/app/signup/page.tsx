"use client";

import { useState } from 'react';
import { Church, Loader2, ArrowRight, UserPlus } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { registerUser } from '@/app/actions/auth';
import Link from "next/link";

export default function SignupPage() {
    const router = useRouter();
    const [step, setStep] = useState<'ROLE_SELECT' | 'FORM'>('ROLE_SELECT');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setLoading(true);
        setError('');

        const formData = new FormData(event.currentTarget);

        try {
            const result = await registerUser(formData);

            if (result.success) {
                // Redirect to login with success flag
                router.push("/login?registered=true");
            } else {
                setError(result.error || "Registration failed");
            }
        } catch (e) {
            setError("An unexpected error occurred");
        } finally {
            setLoading(false);
        }
    }

    if (step === 'ROLE_SELECT') {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-950 text-white relative overflow-hidden">
                {/* Background Effects */}
                <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
                    <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-600/20 rounded-full blur-[120px]" />
                    <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-600/20 rounded-full blur-[120px]" />
                </div>

                <div className="relative z-10 w-full max-w-4xl p-8">
                    <div className="text-center mb-12">
                        <div className="inline-flex items-center justify-center p-4 bg-white/5 rounded-2xl mb-6 shadow-2xl backdrop-blur-sm border border-white/10">
                            <Church size={40} className="text-purple-400" />
                        </div>
                        <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">Welcome to Lumina</h1>
                        <p className="text-xl text-gray-400">How would you like to get started today?</p>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6 max-w-2xl mx-auto">
                        {/* Member Option */}
                        <button
                            onClick={() => setStep('FORM')}
                            className="bg-white/5 hover:bg-white/10 border border-white/10 hover:border-purple-500/50 p-8 rounded-3xl text-left transition-all group relative overflow-hidden"
                        >
                            <div className="w-14 h-14 bg-purple-500/20 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                                <UserPlus size={24} className="text-purple-400" />
                            </div>
                            <h3 className="text-2xl font-bold mb-2">I&apos;m a Member</h3>
                            <p className="text-slate-400 leading-relaxed">
                                Join your church community to connect, give, and grow.
                            </p>
                            <div className="mt-8 flex items-center text-purple-400 font-bold text-sm">
                                Create Account <ArrowRight size={16} className="ml-2 group-hover:translate-x-1 transition-transform" />
                            </div>
                        </button>

                        {/* Leader Option */}
                        <button
                            onClick={() => router.push('/signup/leader')}
                            className="bg-white/5 hover:bg-white/10 border border-white/10 hover:border-indigo-500/50 p-8 rounded-3xl text-left transition-all group relative overflow-hidden"
                        >
                            <div className="absolute top-0 right-0 bg-indigo-600 text-white text-[10px] uppercase font-bold px-3 py-1 rounded-bl-xl">For Pastors</div>
                            <div className="w-14 h-14 bg-indigo-500/20 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                                <Church size={24} className="text-indigo-400" />
                            </div>
                            <h3 className="text-2xl font-bold mb-2">I&apos;m a Leader</h3>
                            <p className="text-slate-400 leading-relaxed">
                                Register your church organization and manage operations.
                            </p>
                            <div className="mt-8 flex items-center text-indigo-400 font-bold text-sm">
                                Launch Church <ArrowRight size={16} className="ml-2 group-hover:translate-x-1 transition-transform" />
                            </div>
                        </button>
                    </div>

                    <div className="text-center mt-12">
                        <span className="text-slate-400 text-sm">Already have an account? </span>
                        <Link href="/login" className="text-purple-400 hover:text-purple-300 text-sm font-medium transition-colors">Sign in</Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-950 text-white relative overflow-hidden">
            {/* Background Effects */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
                <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-600/20 rounded-full blur-[120px]" />
                <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-600/20 rounded-full blur-[120px]" />
            </div>

            <div className="absolute top-8 left-8 z-20">
                <button onClick={() => setStep('ROLE_SELECT')} className="text-slate-400 hover:text-white flex items-center gap-2 text-sm font-bold transition-colors">
                    <ArrowRight className="rotate-180" size={16} /> Back
                </button>
            </div>

            <div className="relative z-10 w-full max-w-md p-8">
                <div className="text-center mb-10">
                    <div className="inline-flex items-center justify-center p-4 bg-white/5 rounded-2xl mb-6 shadow-2xl backdrop-blur-sm border border-white/10">
                        <Church size={40} className="text-purple-400" />
                    </div>
                    <h1 className="text-4xl font-bold tracking-tight mb-2">Join Lumina</h1>
                    <p className="text-gray-400">Create your Member account</p>
                </div>

                <div className="bg-white/5 backdrop-blur-xl border border-white/12 p-8 rounded-3xl shadow-2xl">
                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-300 ml-1">First Name</label>
                                <input
                                    name="firstName"
                                    type="text"
                                    required
                                    placeholder="John"
                                    className="w-full bg-black/20 border border-white/10 rounded-xl p-3.5 text-white placeholder:text-gray-600 focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 outline-none transition-all"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-300 ml-1">Last Name</label>
                                <input
                                    name="lastName"
                                    type="text"
                                    required
                                    placeholder="Doe"
                                    className="w-full bg-black/20 border border-white/10 rounded-xl p-3.5 text-white placeholder:text-gray-600 focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 outline-none transition-all"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-300 ml-1">Email Address</label>
                            <input
                                name="email"
                                type="email"
                                required
                                placeholder="john@example.com"
                                className="w-full bg-black/20 border border-white/10 rounded-xl p-3.5 text-white placeholder:text-gray-600 focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 outline-none transition-all"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-300 ml-1">Password</label>
                            <input
                                name="password"
                                type="password"
                                required
                                placeholder="Create a strong password"
                                className="w-full bg-black/20 border border-white/10 rounded-xl p-3.5 text-white placeholder:text-gray-600 focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 outline-none transition-all"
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
                            className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-bold p-4 rounded-xl shadow-lg shadow-purple-600/20 transition-all active:scale-[0.98] flex items-center justify-center gap-2 group disabled:opacity-50 disabled:cursor-not-allowed mt-2"
                        >
                            {loading ? <Loader2 className="animate-spin" /> : <>Create Account <UserPlus size={18} className="group-hover:translate-x-1 transition-transform" /></>}
                        </button>

                        <div className="text-center pt-2">
                            <span className="text-slate-400 text-sm">Already a member? </span>
                            <Link href="/login" className="text-purple-400 hover:text-purple-300 text-sm font-medium transition-colors">Sign in</Link>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
