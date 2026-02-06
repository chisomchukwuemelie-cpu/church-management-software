
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { registerTenant } from '@/app/actions/tenants';
import { Church, ArrowRight, Loader2, Sparkles, Building2, User, Mail, Lock } from 'lucide-react';
import Link from 'next/link';

export default function RegisterChurchPage() {
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setLoading(true);
        setError(null);

        const formData = new FormData(e.currentTarget);
        const result = await registerTenant(formData);

        if (result.error) {
            setError(result.error);
            setLoading(false);
        } else {
            router.push('/login?message=Registration successful! Please log in.');
        }
    }

    return (
        <div className="min-h-screen bg-[#020617] text-white relative overflow-hidden flex items-center justify-center p-4">
            {/* Animated Background Gradients */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
                <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-indigo-600/20 rounded-full blur-[120px] animate-pulse" />
                <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-purple-600/20 rounded-full blur-[120px] animate-pulse delay-700" />
            </div>

            <div className="relative z-10 w-full max-w-2xl grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
                {/* Branding / Info Side */}
                <div className="hidden lg:block space-y-8 pr-8">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-md text-indigo-400 text-sm font-medium">
                        <Sparkles size={16} />
                        Join 500+ Churches
                    </div>
                    <h1 className="text-5xl font-bold leading-tight">
                        Transform your <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">Ministry</span> with ease.
                    </h1>
                    <p className="text-slate-400 text-lg">
                        Get started with Lumina Church OS today. Powerful management tools designed for the modern church.
                    </p>
                    <ul className="space-y-4">
                        {[
                            'Seamless Multi-Tenancy',
                            'Automated SMS Broadcasts',
                            'Advanced Member Analytics',
                            'Tiered Subscription Plans'
                        ].map((feature) => (
                            <li key={feature} className="flex items-center gap-3 text-slate-300">
                                <div className="h-2 w-2 rounded-full bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.5)]" />
                                {feature}
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Form Side */}
                <div className="bg-white/5 backdrop-blur-2xl border border-white/10 p-8 rounded-[2rem] shadow-2xl relative">
                    <div className="absolute -top-6 -right-6 p-4 bg-indigo-600 rounded-2xl shadow-xl shadow-indigo-600/20 animate-bounce group cursor-default">
                        <Church className="h-8 w-8 text-white transition-transform group-hover:scale-110" />
                    </div>

                    <div className="mb-8">
                        <h2 className="text-2xl font-bold mb-2">Create your account</h2>
                        <p className="text-slate-400 text-sm font-medium">Complete the form to get started</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="space-y-4">
                            <div className="relative">
                                <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 h-5 w-5" />
                                <input
                                    name="name"
                                    type="text"
                                    required
                                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-12 pr-4 py-3 text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all font-medium"
                                    placeholder="Organization Name"
                                />
                            </div>

                            <div className="flex gap-2">
                                <div className="relative flex-1">
                                    <input
                                        name="subdomain"
                                        type="text"
                                        required
                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all font-medium"
                                        placeholder="Subdomain"
                                    />
                                </div>
                                <div className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-slate-400 font-mono text-sm flex items-center">
                                    .church.org
                                </div>
                            </div>
                        </div>

                        <div className="h-px bg-white/10 my-4" />

                        <div className="space-y-4">
                            <div className="relative">
                                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 h-5 w-5" />
                                <input
                                    name="adminName"
                                    type="text"
                                    required
                                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-12 pr-4 py-3 text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all font-medium"
                                    placeholder="Admin Full Name"
                                />
                            </div>

                            <div className="relative">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 h-5 w-5" />
                                <input
                                    name="email"
                                    type="email"
                                    required
                                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-12 pr-4 py-3 text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all font-medium"
                                    placeholder="Admin Email Address"
                                />
                            </div>

                            <div className="relative">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 h-5 w-5" />
                                <input
                                    name="password"
                                    type="password"
                                    required
                                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-12 pr-4 py-3 text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all font-medium"
                                    placeholder="Strong Password"
                                />
                            </div>
                        </div>

                        {error && (
                            <div className="p-4 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-sm text-center font-bold animate-pulse">
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold py-4 rounded-xl shadow-lg shadow-indigo-500/20 transition-all active:scale-[0.98] flex items-center justify-center gap-2 group disabled:opacity-50 mt-6"
                        >
                            {loading ? <Loader2 className="animate-spin" /> : <>Complete Registration <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" /></>}
                        </button>
                    </form>

                    <p className="text-center text-slate-400 text-sm mt-8 border-t border-white/5 pt-6">
                        Already part of the movement?{' '}
                        <Link href="/login" className="text-white hover:text-indigo-400 font-bold transition-colors">
                            Log in here
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
