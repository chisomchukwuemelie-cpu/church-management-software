'use client';

import { useState } from 'react';
import { Loader2, Mail, ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

export default function ForgotPasswordPage() {
    const [loading, setLoading] = useState(false);
    const [sent, setSent] = useState(false);
    const [error, setError] = useState('');
    const [email, setEmail] = useState('');

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const res = await fetch('/api/auth/forgot-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email }),
            });

            if (res.ok) {
                setSent(true);
            } else {
                const data = await res.json().catch(() => ({}));
                setError(data.error ?? 'Something went wrong. Please try again.');
            }
        } catch {
            setError('Unable to reach the server. Check your connection.');
        } finally {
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
                    <h1 className="text-2xl font-bold text-white tracking-tight">Reset your password</h1>
                    <p className="text-slate-500 text-sm mt-1 text-center max-w-xs">
                        Enter your email and we'll send you a link to reset your password.
                    </p>
                </div>

                {/* Card */}
                <div className="bg-white/[0.04] backdrop-blur-2xl border border-white/[0.08] rounded-2xl p-8 shadow-2xl shadow-black/60">
                    {sent ? (
                        <div className="text-center py-4">
                            <div className="w-14 h-14 bg-emerald-500/10 rounded-2xl flex items-center justify-center mx-auto mb-5 border border-emerald-500/20">
                                <CheckCircle2 className="w-7 h-7 text-emerald-400" />
                            </div>
                            <h2 className="text-lg font-semibold text-white mb-2">Check your inbox</h2>
                            <p className="text-slate-500 text-sm leading-relaxed">
                                If <span className="text-white font-medium">{email}</span> is registered, you'll receive a reset link shortly.
                            </p>
                            <Link
                                href="/login"
                                className="inline-flex items-center gap-2 mt-6 text-sm text-primary font-semibold hover:text-primary/80 transition-colors"
                            >
                                <ArrowLeft className="w-4 h-4" /> Back to Sign In
                            </Link>
                        </div>
                    ) : (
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
                                        Email address
                                    </label>
                                    <div className="relative">
                                        <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                                        <input
                                            type="email"
                                            required
                                            autoComplete="email"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/[0.05] border border-white/[0.08] focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all placeholder:text-slate-700 text-white text-sm"
                                            placeholder="admin@yourchurch.org"
                                        />
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full py-3 px-4 bg-primary hover:bg-primary/90 text-white rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-primary/20 disabled:opacity-60 disabled:cursor-not-allowed mt-1"
                                >
                                    {loading
                                        ? <Loader2 className="w-4 h-4 animate-spin" />
                                        : 'Send Reset Link'
                                    }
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
                    )}
                </div>

                <p className="mt-6 text-center text-slate-700 text-xs">
                    © {new Date().getFullYear()} Rhema Suite. All rights reserved.
                </p>
            </div>
        </div>
    );
}
