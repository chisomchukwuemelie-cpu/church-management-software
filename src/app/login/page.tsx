'use client';

import { useState, Suspense } from 'react';
import { Loader2, ArrowRight, Mail, Lock, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { signIn } from 'next-auth/react';
import Link from 'next/link';
import Image from 'next/image';

function SuccessMessage() {
    const searchParams = useSearchParams();
    const message = searchParams.get('message');
    return message ? (
        <div className="mb-5 p-3.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-sm font-medium text-emerald-400">
            {message}
        </div>
    ) : null;
}

export default function LoginPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setLoading(true);
        setError('');

        const formData = new FormData(event.currentTarget);
        const email = formData.get('email') as string;
        const password = formData.get('password') as string;

        try {
            const result = await signIn('credentials', { email, password, redirect: false });
            if (result?.error) {
                setError("Invalid email or password. Please try again.");
                setLoading(false);
            } else {
                router.refresh();
                router.push('/admin');
            }
        } catch {
            setError("Something went wrong. Please try again.");
            setLoading(false);
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#020617] text-white relative overflow-hidden p-4">
            {/* Ambient glow */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-32 -left-32 w-[600px] h-[600px] bg-blue-600/8 rounded-full blur-[130px]" />
                <div className="absolute -bottom-32 -right-32 w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-[120px]" />
            </div>

            <div className="relative z-10 w-full max-w-[420px]">
                {/* Branding */}
                <div className="flex flex-col items-center mb-8">
                    <Link href="/" className="flex items-center gap-3 mb-6 group">
                        <div className="w-10 h-10 rounded-xl overflow-hidden relative bg-white shadow-lg shadow-blue-500/10 group-hover:scale-105 transition-transform">
                            <Image src="/logo.png" alt="Rhema Suite" fill className="object-cover" priority />
                        </div>
                        <span className="text-xl font-bold text-white tracking-tight">Rhema Suite</span>
                    </Link>
                    <h1 className="text-2xl font-bold text-white tracking-tight">Welcome back</h1>
                    <p className="text-slate-500 text-sm mt-1">Sign in to your church dashboard</p>
                </div>

                {/* Glassmorphism card */}
                <div className="bg-white/[0.04] backdrop-blur-2xl border border-white/[0.08] rounded-2xl p-8 shadow-2xl shadow-black/60">
                    <Suspense fallback={null}>
                        <SuccessMessage />
                    </Suspense>

                    {error && (
                        <div className="mb-5 p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-400 flex items-start gap-3">
                            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                            <p>{error}</p>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-1.5">
                            <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-widest">Email</label>
                            <div className="relative">
                                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                                <input
                                    type="email"
                                    name="email"
                                    required
                                    autoComplete="email"
                                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/[0.05] border border-white/[0.08] focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all placeholder:text-slate-700 text-white text-sm"
                                    placeholder="admin@yourchurch.org"
                                />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-widest">Password</label>
                            <div className="relative">
                                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    name="password"
                                    required
                                    autoComplete="current-password"
                                    className="w-full pl-10 pr-12 py-2.5 rounded-xl bg-white/[0.05] border border-white/[0.08] focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all placeholder:text-slate-700 text-white text-sm"
                                    placeholder="••••••••••"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-600 hover:text-slate-300 transition-colors"
                                >
                                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>
                        </div>

                        <div className="flex items-center justify-between pt-1">
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input type="checkbox" className="w-4 h-4 rounded accent-primary bg-white/5 border-slate-700" />
                                <span className="text-sm text-slate-500 select-none">Remember me</span>
                            </label>
                            <Link href="/forgot-password" className="text-xs text-slate-500 hover:text-primary transition-colors">
                                Forgot password?
                            </Link>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3 px-4 bg-primary hover:bg-primary/90 text-white rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-primary/20 disabled:opacity-60 disabled:cursor-not-allowed mt-1"
                        >
                            {loading
                                ? <Loader2 className="w-4 h-4 animate-spin" />
                                : <><span>Sign In</span><ArrowRight className="w-4 h-4" /></>
                            }
                        </button>
                    </form>

                    <div className="mt-6 pt-5 border-t border-white/[0.06] text-center">
                        <p className="text-sm text-slate-600">
                            New here?{' '}
                            <Link href="/register-church" className="text-primary font-semibold hover:text-primary/80 transition-colors">
                                Register your church
                            </Link>
                        </p>
                    </div>
                </div>

                <p className="mt-6 text-center text-slate-700 text-xs">
                    © {new Date().getFullYear()} Rhema Suite. All rights reserved.
                </p>
            </div>
        </div>
    );
}
