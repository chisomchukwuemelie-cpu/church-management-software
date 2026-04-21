import Link from "next/link";
import { ArrowLeft, Calendar } from "lucide-react";

export default function DemoPage() {
    return (
        <div className="min-h-screen bg-[#020617] text-white flex flex-col items-center justify-center p-6 relative overflow-hidden">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/10 rounded-full blur-[120px] text-primary-foreground" />

            <div className="relative z-10 max-w-md w-full bg-white/5 backdrop-blur-xl border border-white/10 p-10 rounded-[2.5rem] shadow-2xl text-center">
                <div className="w-16 h-16 bg-primary/20 rounded-2xl flex items-center justify-center mx-auto mb-6 text-primary-foreground">
                    <Calendar className="w-8 h-8 text-primary" />
                </div>
                <h1 className="text-3xl font-black italic uppercase tracking-tighter mb-4">Book a Demo</h1>
                <p className="text-slate-400 font-medium mb-8">
                    Discover how Rhema Suite can transform your ministry. Choose a time that works best for your team.
                </p>
                <div className="space-y-4">
                    <button className="w-full py-4 bg-primary hover:bg-primary/90 rounded-xl font-bold transition-all shadow-lg shadow-indigo-600/20 active:scale-95 text-sm uppercase tracking-widest">
                        Schedule Call (Calendly)
                    </button>
                    <Link href="/register-church" className="w-full py-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl font-bold transition-all block text-sm uppercase tracking-widest">
                        Or Start Free Trial
                    </Link>
                </div>
            </div>

            <Link href="/" className="fixed top-8 left-8 flex items-center gap-2 text-slate-400 hover:text-white transition-colors">
                <ArrowLeft className="w-4 h-4" /> Back to Home
            </Link>
        </div>
    );
}
