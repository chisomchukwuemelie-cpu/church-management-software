"use client";

import Link from "next/link";
import {
    ArrowRight,
    Users,
    Heart,
    Calendar,
    ArrowUpRight,
    ShieldCheck,
    Music,
    MessageCircle,
    Zap,
    CreditCard,
    LayoutGrid,
    ChevronRight,
    Sparkles,
    Globe,
    Lock,
    BarChart3
} from "lucide-react";
import { motion } from "framer-motion";

export default function LandingPage() {
    return (
        <div className="min-h-screen bg-[#020617] text-slate-200 selection:bg-indigo-500/30 overflow-x-hidden font-sans">
            {/* Premium Navigation */}
            <nav className="fixed top-0 left-0 w-full z-[100] border-b border-white/5 bg-[#020617]/80 backdrop-blur-xl">
                <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                        <div className="w-10 h-10 bg-gradient-to-tr from-indigo-600 to-violet-500 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
                            <Heart className="w-5 h-5 text-white fill-current" />
                        </div>
                        <span className="text-2xl font-black tracking-tighter text-white uppercase italic">RHEMA SUITE<span className="text-indigo-500 not-italic">.</span></span>
                    </div>

                    <div className="hidden lg:flex items-center gap-10 text-[11px] font-black uppercase tracking-[0.2em] text-slate-400">
                        <Link href="#features" className="hover:text-white transition-colors">Platform</Link>
                        <Link href="#solutions" className="hover:text-white transition-colors">Solutions</Link>
                        <Link href="#pricing" className="hover:text-white transition-colors">Enterprise</Link>
                        <Link href="/demo" className="hover:text-white transition-colors">Resources</Link>
                    </div>

                    <div className="flex items-center gap-6">
                        <Link href="/login" className="text-xs font-black uppercase tracking-widest text-slate-400 hover:text-white transition-colors">
                            Sign In
                        </Link>
                        <Link
                            href="/register-church"
                            className="px-6 py-3 text-xs font-black uppercase tracking-widest text-white bg-indigo-600 hover:bg-indigo-500 rounded-full transition-all shadow-xl shadow-indigo-600/20 active:scale-95"
                        >
                            Get Started
                        </Link>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="relative min-h-screen flex items-center pt-32 lg:pt-20 overflow-hidden">
                {/* Background Elements */}
                <div className="absolute inset-0 z-0">
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1000px] h-[1000px] bg-indigo-600/10 rounded-full blur-[120px]" />
                    <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-violet-600/10 rounded-full blur-[100px]" />
                    <div
                        className="absolute inset-0 opacity-20"
                        style={{
                            backgroundImage: `url('/images/hero-bg.png')`,
                            backgroundSize: 'cover',
                            backgroundPosition: 'center'
                        }}
                    />
                </div>

                <div className="max-w-7xl mx-auto px-6 relative z-10 w-full">
                    <div className="max-w-4xl pt-10">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8 }}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-md mb-8"
                        >
                            <Sparkles className="w-4 h-4 text-indigo-400" />
                            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-300">New: AI-Powered Insights Enabled</span>
                        </motion.div>

                        <motion.h1
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, delay: 0.1 }}
                            className="text-6xl md:text-8xl font-black tracking-tighter text-white leading-[0.9] mb-10 italic uppercase border-l-8 border-indigo-600 pl-8"
                        >
                            Unleash the <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-violet-400 to-fuchsia-400">future of ministry.</span>
                        </motion.h1>

                        <motion.p
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, delay: 0.2 }}
                            className="text-xl text-slate-400 max-w-2xl mb-12 font-medium leading-relaxed italic"
                        >
                            The most advanced church management suite built for the modern era. Seamless automation, radical engagement, and total control.
                        </motion.p>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, delay: 0.3 }}
                            className="flex flex-col sm:flex-row items-center gap-6"
                        >
                            <Link
                                href="/register-church"
                                className="w-full sm:w-auto px-10 py-6 text-sm font-black uppercase tracking-[0.2em] text-slate-950 bg-white hover:bg-slate-200 rounded-2xl transition-all shadow-2xl shadow-white/5 active:scale-95 flex items-center justify-center gap-3"
                            >
                                Start 30-Day Trial <ArrowRight className="w-5 h-5" />
                            </Link>
                            <Link
                                href="/demo"
                                className="w-full sm:w-auto px-10 py-6 text-sm font-black uppercase tracking-[0.2em] text-white bg-white/5 border border-white/10 hover:bg-white/10 rounded-2xl transition-all backdrop-blur-md"
                            >
                                Book a Demo
                            </Link>
                        </motion.div>
                    </div>
                </div>

                {/* Floating Stats */}
                <div className="absolute right-0 bottom-20 hidden xl:block">
                    <motion.div
                        initial={{ opacity: 0, x: 50 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 1, delay: 0.5 }}
                        className="bg-white/5 backdrop-blur-2xl border-l border-t border-white/10 p-12 rounded-tl-[100px] flex gap-12"
                    >
                        <div className="space-y-1">
                            <p className="text-4xl font-black text-white italic">2.4M+</p>
                            <p className="text-[10px] font-black uppercase tracking-widest text-indigo-400">Members Managed</p>
                        </div>
                        <div className="space-y-1 border-l border-white/10 pl-12">
                            <p className="text-4xl font-black text-white italic">99.9%</p>
                            <p className="text-[10px] font-black uppercase tracking-widest text-indigo-400">System Uptime</p>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Platform Feature Grid (CCI Style Bento) */}
            <section id="features" className="py-32 relative">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="mb-20">
                        <h2 className="text-xs font-black uppercase tracking-[0.3em] text-indigo-500 mb-4">Core Platform</h2>
                        <h3 className="text-5xl font-black text-white italic tracking-tighter uppercase italic">Engineered for <br /> <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 to-violet-500">Excellence.</span></h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-6 gap-6">
                        {/* Member Hub - Large Card */}
                        <div className="md:col-span-4 lg:col-span-3 bg-slate-900/40 backdrop-blur-xl border border-white/5 rounded-[3rem] p-10 overflow-hidden relative group hover:border-indigo-500/30 transition-all">
                            <div className="relative z-10">
                                <Users className="w-12 h-12 text-indigo-500 mb-8" />
                                <h4 className="text-3xl font-black text-white italic uppercase tracking-tighter mb-4">Member Hub</h4>
                                <p className="text-slate-400 font-medium leading-relaxed max-w-sm italic">
                                    The ultimate membership experience. Custom cards, growth tracks, and personal ministry dashboards.
                                </p>
                            </div>
                            <div className="absolute bottom-[-10%] right-[-10%] w-64 h-64 bg-indigo-600/20 rounded-full blur-3xl group-hover:bg-indigo-600/40 transition-all" />
                        </div>

                        {/* Automated Triggers */}
                        <div className="md:col-span-2 lg:col-span-3 bg-slate-900/40 backdrop-blur-xl border border-white/5 rounded-[3rem] p-10 group hover:border-violet-500/30 transition-all">
                            <Zap className="w-12 h-12 text-violet-500 mb-8" />
                            <h4 className="text-3xl font-black text-white italic uppercase tracking-tighter mb-4">Automations</h4>
                            <p className="text-slate-400 font-medium leading-relaxed italic">
                                Set workflows on autopilot. Auto-welcome first-timers and nurture leaders with zero manual input.
                            </p>
                        </div>

                        {/* QR Ecosystem */}
                        <div className="md:col-span-2 lg:col-span-2 bg-[#020617] border border-white/5 rounded-[3rem] p-10 group hover:border-emerald-500/30 transition-all">
                            <BarChart3 className="w-10 h-10 text-emerald-500 mb-6" />
                            <h4 className="text-xl font-black text-white uppercase tracking-tighter mb-4 italic">Live Analytics</h4>
                            <p className="text-sm text-slate-500 font-medium italic">
                                Real-time headcount and engagement tracking for every service.
                            </p>
                        </div>

                        {/* Secure Financials */}
                        <div className="md:col-span-2 lg:col-span-2 bg-slate-900/40 backdrop-blur-xl border border-white/5 rounded-[3rem] p-10 group hover:border-amber-500/30 transition-all">
                            <CreditCard className="w-10 h-10 text-amber-500 mb-6" />
                            <h4 className="text-xl font-black text-white uppercase tracking-tighter mb-4 italic">Giving Suite</h4>
                            <p className="text-sm text-slate-500 font-medium italic">
                                Frictionless tithes, offerings, and fund management with instant statements.
                            </p>
                        </div>

                        {/* Communication */}
                        <div className="md:col-span-2 lg:col-span-2 bg-gradient-to-br from-indigo-600 to-violet-700 rounded-[3rem] p-10 shadow-2xl shadow-indigo-500/10">
                            <MessageCircle className="w-10 h-10 text-white mb-6" />
                            <h4 className="text-xl font-black text-white uppercase tracking-tighter mb-4 italic">Broadcast</h4>
                            <p className="text-sm text-indigo-100 font-medium italic">
                                Segmentation-based SMS and Email alerts with built-in templates.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            <section id="pricing" className="py-40 relative">
                <div className="max-w-7xl mx-auto px-6 text-center">
                    <div className="relative bg-[#080c1d] border border-white/5 rounded-[4rem] p-20 overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-indigo-600/20 to-transparent opacity-50" />
                        <div className="relative z-10 max-w-3xl mx-auto">
                            <h2 className="text-5xl md:text-7xl font-black text-white uppercase italic tracking-tighter mb-10 leading-[0.9]">
                                Elevate your <br />
                                <span className="text-indigo-500">Ministry.</span>
                            </h2>
                            <p className="text-xl text-slate-400 font-medium mb-12 italic">
                                Join 1,000+ churches globally utilizing Rhema Suite to drive radical spiritual and organizational growth.
                            </p>
                            <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
                                <Link href="/register-church" className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-white text-slate-900 font-bold hover:bg-slate-50 transition-colors">
                                    Start Free Trial <ArrowRight size={18} />
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="border-t border-white/5 py-12">
                <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="flex items-center gap-6 text-[11px] font-black uppercase tracking-widest text-slate-500">
                        <Link href="#" className="hover:text-white transition-colors">Privacy</Link>
                        <Link href="#" className="hover:text-white transition-colors">Terms</Link>
                        <Link href="#" className="hover:text-white transition-colors">API</Link>
                    </div>

                    <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">
                        &copy; {new Date().getFullYear()} Rhema Suite. All rights reserved.
                    </p>
                </div>
            </footer>
        </div>
    );
}
