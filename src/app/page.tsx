import Link from "next/link";
import {
    ArrowRight,
    CheckCircle2,
    PlayCircle,
    Users,
    Heart,
    Calendar,
    ArrowUpRight,
    ShieldCheck,
    Music,
    MessageCircle,
    BarChart3,
    Smartphone
} from "lucide-react";
import { auth } from "@/auth";
import { redirect } from "next/navigation";

export default async function LandingPage() {
    const session = await auth();

    // Redundant but robust server-side redirect for logged-in users
    if (session?.user) {
        const role = (session.user as any).role;
        if (role === "SUPER_ADMIN") redirect("/super-admin");
        if (role === "ADMIN") redirect("/admin");
        redirect("/app");
    }

    return (
        <div className="min-h-screen bg-[#020617] text-white selection:bg-indigo-500/30 overflow-x-hidden">
            {/* Navigation */}
            <header className="fixed top-0 left-0 w-full z-50 border-b border-white/5 bg-[#020617]/80 backdrop-blur-xl">
                <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
                    <div className="flex items-center gap-2 group cursor-pointer">
                        <div className="bg-indigo-600 p-2 rounded-xl group-hover:scale-110 transition-transform duration-300 shadow-lg shadow-indigo-500/20">
                            <Heart className="w-5 h-5 text-white fill-current" />
                        </div>
                        <span className="text-xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">Lumina</span>
                    </div>

                    <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-400">
                        <Link href="#features" className="hover:text-white transition-colors hover:scale-105 transform">Features</Link>
                        <Link href="#solutions" className="hover:text-white transition-colors hover:scale-105 transform">Solutions</Link>
                        <Link href="#pricing" className="hover:text-white transition-colors hover:scale-105 transform">Pricing</Link>
                        <Link href="#resources" className="hover:text-white transition-colors hover:scale-105 transform">Resources</Link>
                    </nav>

                    <div className="flex items-center gap-4">
                        <Link href="/admin" className="text-sm font-medium text-slate-300 hover:text-white transition-colors flex items-center gap-2">
                            <ShieldCheck className="w-4 h-4" />
                            Admin Login
                        </Link>
                        <Link
                            href="/signup"
                            className="px-5 py-2.5 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-500 rounded-full transition-all hover:scale-105 active:scale-95 shadow-lg shadow-indigo-500/25 flex items-center gap-2"
                        >
                            Get Started
                        </Link>
                    </div>
                </div>
            </header>

            {/* Hero Section */}
            <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
                {/* Dynamic Background */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1200px] h-[800px] bg-indigo-600/20 rounded-full blur-[120px] -z-10 mix-blend-screen animate-pulse-slow" />
                <div className="absolute bottom-0 right-0 w-[800px] h-[800px] bg-purple-600/10 rounded-full blur-[100px] -z-10 mix-blend-screen" />

                <div className="max-w-7xl mx-auto px-6 text-center relative z-10">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-indigo-300 text-sm font-medium mb-8 animate-fade-in-up backdrop-blur-md hover:bg-white/10 transition-colors cursor-default">
                        <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
                        </span>
                        Reimagining Church Management
                    </div>

                    <h1 className="text-5xl lg:text-8xl font-bold tracking-tight mb-8 bg-clip-text text-transparent bg-gradient-to-b from-white via-white to-slate-400 leading-[1.1]">
                        The Operating System <br />
                        <span className="text-indigo-500">for Modern Ministry.</span>
                    </h1>

                    <p className="text-lg lg:text-xl text-slate-400 max-w-2xl mx-auto mb-12 leading-relaxed">
                        Lumina is an all-in-one platform designed to help your church grow, connect, and thrive.
                        From kids check-in to giving, we&apos;ve got you covered.
                    </p>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-24">
                        <Link
                            href="/register-church"
                            className="w-full sm:w-auto px-8 py-4 text-white bg-indigo-600 hover:bg-indigo-500 rounded-2xl font-bold transition-all hover:scale-105 active:scale-95 flex items-center justify-center gap-3 shadow-xl shadow-indigo-500/20"
                        >
                            Start Your Free Trial
                            <ArrowRight className="w-5 h-5" />
                        </Link>
                        <Link
                            href="/demo"
                            className="w-full sm:w-auto px-8 py-4 text-slate-300 bg-white/5 hover:bg-white/10 hover:text-white backdrop-blur-sm border border-white/10 rounded-2xl font-bold transition-all hover:scale-105 active:scale-95 flex items-center justify-center gap-3"
                        >
                            <PlayCircle className="w-5 h-5" />
                            Watch Demo
                        </Link>
                    </div>

                    {/* Bento Grid Features */}
                    <div id="features" className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6 max-w-7xl mx-auto text-left">

                        {/* 1. People & Membership (Large) */}
                        <div className="col-span-1 md:col-span-2 lg:col-span-2 row-span-2 p-8 rounded-[2rem] bg-gradient-to-br from-indigo-900/40 to-slate-900/40 border border-white/10 backdrop-blur-md group hover:border-indigo-500/30 transition-all duration-500 overflow-hidden relative">
                            <div className="absolute top-0 right-0 p-8 opacity-20 group-hover:opacity-30 transition-opacity">
                                <Users className="w-48 h-48 text-indigo-500 rotate-12 transform translate-x-10 -translate-y-10" />
                            </div>
                            <div className="relative z-10 h-full flex flex-col justify-between">
                                <div>
                                    <div className="w-14 h-14 bg-indigo-500 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-indigo-500/30 group-hover:scale-110 transition-transform duration-300">
                                        <Users className="w-7 h-7 text-white" />
                                    </div>
                                    <h3 className="text-3xl font-bold mb-4 text-white">People & Membership</h3>
                                    <p className="text-slate-400 text-lg leading-relaxed max-w-md">
                                        Know your people, not just their names. Track spiritual journeys, manage households, and ensure no one falls through the cracks.
                                    </p>
                                </div>
                                <div className="mt-8">
                                    <div className="inline-flex items-center gap-2 text-indigo-400 font-semibold group-hover:gap-3 transition-all">
                                        Explore Directory <ArrowUpRight className="w-4 h-4" />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* 2. Giving (Tall) */}
                        <div className="col-span-1 md:col-span-1 lg:col-span-1 row-span-2 p-8 rounded-[2rem] bg-slate-900/40 border border-white/10 backdrop-blur-md group hover:border-emerald-500/30 transition-all duration-500 relative overflow-hidden">
                            <div className="absolute inset-0 bg-emerald-500/5 group-hover:bg-emerald-500/10 transition-colors" />
                            <div className="w-12 h-12 bg-emerald-500/20 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                                <Heart className="w-6 h-6 text-emerald-400" />
                            </div>
                            <h3 className="text-2xl font-bold mb-3 text-white">Generosity</h3>
                            <p className="text-slate-400 leading-relaxed mb-6">
                                Secure, seamless giving for your congregation. Online, mobile, and recurring donations.
                            </p>
                            <div className="absolute bottom-0 left-0 w-full h-32 bg-gradient-to-t from-emerald-900/20 to-transparent" />
                        </div>

                        {/* 3. Worship Planning */}
                        <div className="col-span-1 p-8 rounded-[2rem] bg-slate-900/40 border border-white/10 backdrop-blur-md group hover:border-pink-500/30 transition-all duration-500">
                            <div className="w-12 h-12 bg-pink-500/20 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                                <Music className="w-6 h-6 text-pink-400" />
                            </div>
                            <h3 className="text-xl font-bold mb-2 text-white">Worship</h3>
                            <p className="text-slate-400 text-sm">Plan services, schedule teams, and manage songs effortlessly.</p>
                        </div>

                        {/* 4. Events */}
                        <div className="col-span-1 p-8 rounded-[2rem] bg-slate-900/40 border border-white/10 backdrop-blur-md group hover:border-orange-500/30 transition-all duration-500">
                            <div className="w-12 h-12 bg-orange-500/20 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                                <Calendar className="w-6 h-6 text-orange-400" />
                            </div>
                            <h3 className="text-xl font-bold mb-2 text-white">Events</h3>
                            <p className="text-slate-400 text-sm">Registration, ticketing, and calendar management made simple.</p>
                        </div>

                        {/* 5. Check-in (Wide) */}
                        <div className="col-span-1 md:col-span-2 p-8 rounded-[2rem] bg-slate-900/40 border border-white/10 backdrop-blur-md group hover:border-blue-500/30 transition-all duration-500 flex items-center gap-6">
                            <div className="w-16 h-16 bg-blue-500/20 rounded-2xl flex flex-shrink-0 items-center justify-center group-hover:scale-110 transition-transform duration-300">
                                <ShieldCheck className="w-8 h-8 text-blue-400" />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold mb-2 text-white">Kids Check-in & Security</h3>
                                <p className="text-slate-400 text-sm">Fast, secure check-in for children and volunteers. Peace of mind for parents.</p>
                            </div>
                        </div>

                        {/* 6. Communication */}
                        <div className="col-span-1 md:col-span-2 lg:col-span-2 p-8 rounded-[2rem] bg-slate-900/40 border border-white/10 backdrop-blur-md group hover:border-purple-500/30 transition-all duration-500 flex items-center justify-between">
                            <div className="max-w-xs">
                                <h3 className="text-xl font-bold mb-2 text-white">Communication</h3>
                                <p className="text-slate-400 text-sm">Email, SMS, and Voice. Keep your community in the loop with powerful messaging tools.</p>
                            </div>
                            <div className="w-16 h-16 bg-purple-500/20 rounded-2xl flex flex-shrink-0 items-center justify-center group-hover:scale-110 transition-transform duration-300">
                                <MessageCircle className="w-8 h-8 text-purple-400" />
                            </div>
                        </div>

                    </div>
                </div>
            </section >


            {/* Solutions Section */}
            < section id="solutions" className="py-24 relative overflow-hidden" >
                <div className="max-w-7xl mx-auto px-6">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 mb-4">
                            Solutions for Every Ministry
                        </h2>
                        <p className="text-slate-400 text-lg max-w-2xl mx-auto">
                            Whether you're a church plant or a multi-site campus, Lumina adapts to your needs.
                        </p>
                    </div>
                </div>
            </section >

            {/* Pricing Section */}
            < section id="pricing" className="py-24 bg-slate-900/20 relative" >
                <div className="max-w-7xl mx-auto px-6">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 mb-4">
                            Simple, Transparent Pricing
                        </h2>
                        <p className="text-slate-400 text-lg max-w-2xl mx-auto">
                            Start for free, upgrade as you grow. No hidden fees.
                        </p>
                    </div>
                    {/* Pricing Cards */}
                    <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
                        {/* Starter Plan */}
                        <div className="p-8 rounded-3xl bg-slate-900/50 border border-white/5 hover:border-indigo-500/30 transition-all group flex flex-col">
                            <h3 className="text-xl font-bold text-white mb-2">Starter</h3>
                            <div className="text-4xl font-bold text-white mb-4">Free<span className="text-lg text-slate-400 font-medium">/mo</span></div>
                            <p className="text-emerald-400 text-xs font-bold uppercase tracking-wider mb-6">Forever Free</p>
                            <p className="text-slate-400 text-sm mb-6">Essential tools for church plants and small ministries.</p>
                            <ul className="space-y-3 mb-8 flex-1">
                                {["Up to 50 members", "Kids Check-in", "Manual Giving Recording", "Volunteer Management"].map(feat => (
                                    <li key={feat} className="flex items-center gap-2 text-sm text-slate-300">
                                        <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" /> {feat}
                                    </li>
                                ))}
                            </ul>
                            <Link href="/signup" className="w-full py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-medium transition-all text-center">Get Started</Link>
                        </div>

                        {/* Growth Plan */}
                        <div className="p-8 rounded-3xl bg-indigo-900/20 border border-indigo-500/50 relative overflow-hidden flex flex-col transform md:-translate-y-4">
                            <div className="absolute top-0 right-0 bg-indigo-500 text-white text-xs font-bold px-3 py-1 rounded-bl-xl">POPULAR</div>
                            <h3 className="text-xl font-bold text-white mb-2">Growth</h3>
                            <div className="text-4xl font-bold text-white mb-4">$5<span className="text-lg text-slate-400 font-medium">/mo</span></div>
                            <p className="text-emerald-400 text-xs font-bold uppercase tracking-wider mb-6">1 Month Free Trial</p>
                            <p className="text-slate-400 text-sm mb-6">Everything you need to engage and retain members.</p>
                            <ul className="space-y-3 mb-8 flex-1">
                                {["Unlimited members", "Online Giving", "SMS & Email Automation", "Service Planning", "Advanced Reporting"].map(feat => (
                                    <li key={feat} className="flex items-center gap-2 text-sm text-indigo-200">
                                        <CheckCircle2 className="w-4 h-4 text-indigo-400 flex-shrink-0" /> {feat}
                                    </li>
                                ))}
                            </ul>
                            <Link href="/register-church" className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold transition-all text-center shadow-lg shadow-indigo-500/25">Start Free Trial</Link>
                        </div>

                        {/* Scale Plan */}
                        <div className="p-8 rounded-3xl bg-slate-900/50 border border-white/5 hover:border-purple-500/30 transition-all group flex flex-col">
                            <h3 className="text-xl font-bold text-white mb-2">Scale</h3>
                            <div className="text-4xl font-bold text-white mb-4">Custom</div>
                            <p className="text-slate-400 text-sm mb-6">Advanced features for multi-site and large organizations.</p>
                            <ul className="space-y-3 mb-8 flex-1">
                                {["Multi-campus support", "Custom App Branding", "Dedicated Success Manager", "API Access", "SSO Integration"].map(feat => (
                                    <li key={feat} className="flex items-center gap-2 text-sm text-slate-300">
                                        <CheckCircle2 className="w-4 h-4 text-purple-500 flex-shrink-0" /> {feat}
                                    </li>
                                ))}
                            </ul>
                            <Link href="/contact" className="w-full py-3 rounded-xl bg-purple-600/10 hover:bg-purple-600/20 text-purple-300 border border-purple-500/20 font-medium transition-all text-center">Contact Sales</Link>
                        </div>
                    </div>
                </div>
            </section >

            {/* Resources Section */}
            < section id="resources" className="py-24 relative" >
                <div className="max-w-7xl mx-auto px-6">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 mb-4">
                            Ministry Resources
                        </h2>
                        <p className="text-slate-400 text-lg max-w-2xl mx-auto">
                            Guides, templates, and articles to help you lead better.
                        </p>
                    </div>
                </div>
            </section >

            <footer className="border-t border-white/5 bg-[#020617] py-12">
                <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
                    <p className="text-slate-500 text-sm">
                        © {new Date().getFullYear()} Lumina. All rights reserved.
                    </p>
                    <div className="flex items-center gap-6">
                        <Link href="/privacy" className="text-sm text-slate-600 hover:text-white transition-colors">Privacy Policy</Link>
                        <Link href="/terms" className="text-sm text-slate-600 hover:text-white transition-colors">Terms of Service</Link>
                        <Link href="/admin" className="text-sm text-slate-600 hover:text-indigo-400 transition-colors flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4" />
                            Admin Portal
                        </Link>
                    </div>
                </div>
            </footer>
        </div >
    );
}
