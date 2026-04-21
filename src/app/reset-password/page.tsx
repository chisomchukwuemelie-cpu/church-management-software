'use client';

import { useState, Suspense, useEffect } from 'react';
import { Loader2, Lock, ArrowLeft, CheckCircle2, AlertCircle, Eye, EyeOff } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';

function ResetPasswordForm() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const token = searchParams.get('token');

    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    useEffect(() => {
        if (!token) {
            setError("Invalid or missing reset token.");
        }
    }, [token]);

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setLoading(true);
        setError('');

        if (password.length < 8) {
            setError("Password must be at least 8 characters long.");
            setLoading(false);
            return;
        }

        try {
            const res = await fetch('/api/auth/reset-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ token, newPassword: password }),
            });

            if (res.ok) {
                setSuccess(true);
            } else {
                const data = await res.json().catch(() => ({}));
                setError(data.error ?? 'Failed to reset password. The link might have expired.');
            }
        } catch {
            setError('Unable to reach the server. Check your connection.');
        } finally {
            setLoading(false);
        }
    }

    if (success) {
        return (
            <div className="text-center py-4">
                <div className="w-14 h-14 bg-emerald-500/10 rounded-2xl flex items-center justify-center mx-auto mb-5 border border-emerald-500/20">
                    <CheckCircle2 className="w-7 h-7 text-emerald-400" />
                </div>
                <h2 className="text-lg font-semibold text-white mb-2">Password reset complete</h2>
                <p className="text-slate-500 text-sm leading-relaxed">
                    Your password has been successfully updated. You can now use your new password to sign in to your dashboard.
                </p>
                <Link
                    href="/login"
                    className="w-full py-3 px-4 bg-primary hover:bg-primary/90 text-white rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-primary/20 mt-6"
                >
                    Sign in with new password
                </Link>
            </div>
        );
    }

    return (
        <>
            {error && (
                <div className="mb-5 p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-400 flex items-start gap-3">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <p>{error}</p>
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                    <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-widest">
                        New Password
                    </label>
                    <div className="relative">
                        <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                        <input
                            type={showPassword ? 'text' : 'password'}
                            required
                            disabled={!token || loading}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full pl-10 pr-12 py-2.5 rounded-xl bg-white/[0.05] border border-white/[0.08] focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all placeholder:text-slate-700 text-white text-sm"
                            placeholder="At least 8 characters"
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

                <button
                    type="submit"
                    disabled={loading || !token}
                    className="w-full py-3 px-4 bg-primary hover:bg-primary/90 text-white rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-primary/20 disabled:opacity-60 disabled:cursor-not-allowed mt-4"
                >
                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Update Password'}
                </button>
            </form>

            <div className="mt-6 pt-5 border-t border-white/[0.06] text-center">
                <Link
                    href="/login"
                    className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-white transition-colors"
                >
                    <ArrowLeft className="w-4 h-4" /> Back to Sign In
                </Link>
            </div>
        </>
    );
}

export default function ResetPasswordPage() {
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
                    <h1 className="text-2xl font-bold text-white tracking-tight">Set new password</h1>
                    <p className="text-slate-500 text-sm mt-1 text-center">
                        Please enter your new strong password below.
                    </p>
                </div>

                <div className="bg-white/[0.04] backdrop-blur-2xl border border-white/[0.08] rounded-2xl p-8 shadow-2xl shadow-black/60">
                    <Suspense fallback={<div className="flex justify-center p-6"><Loader2 className="animate-spin text-primary" /></div>}>
                        <ResetPasswordForm />
                    </Suspense>
                </div>
                
                <p className="mt-6 text-center text-slate-700 text-xs">
                    © {new Date().getFullYear()} Rhema Suite. All rights reserved.
                </p>
            </div>
        </div>
    );
}
