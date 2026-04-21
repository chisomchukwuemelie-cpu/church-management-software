
import { Bell, Shield, Smartphone, ArrowLeft, LogOut, Moon } from "lucide-react";
import Link from "next/link";

export default function ProfileSettingsPage() {
    return (
        <div className="max-w-md mx-auto min-h-screen bg-[#020617] text-slate-200 p-6">
            <Link href="/app/profile" className="flex items-center gap-2 text-primary mb-8">
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Profile</span>
            </Link>

            <div className="space-y-8">
                <div>
                    <h1 className="text-3xl font-bold text-white">Settings</h1>
                    <p className="text-slate-500 text-sm mt-1">Manage app preferences.</p>
                </div>

                <div className="space-y-2">
                    <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] ml-2 mb-2">Preferences</h3>

                    <div className="p-4 bg-slate-900/50 border border-slate-800 rounded-2xl flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-primary/10 text-primary rounded-lg">
                                <Bell className="h-5 w-5" />
                            </div>
                            <span className="font-medium text-white">Notifications</span>
                        </div>
                        <div className="w-10 h-6 bg-primary rounded-full relative cursor-pointer text-primary-foreground">
                            <div className="absolute right-1 top-1 h-4 w-4 bg-white rounded-full shadow-sm" />
                        </div>
                    </div>

                    <div className="p-4 bg-slate-900/50 border border-slate-800 rounded-2xl flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-slate-700/30 text-slate-400 rounded-lg">
                                <Moon className="h-5 w-5" />
                            </div>
                            <span className="font-medium text-white">Dark Mode</span>
                        </div>
                        <div className="w-10 h-6 bg-primary rounded-full relative cursor-pointer text-primary-foreground">
                            <div className="absolute right-1 top-1 h-4 w-4 bg-white rounded-full shadow-sm" />
                        </div>
                    </div>
                </div>

                <div className="space-y-2">
                    <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] ml-2 mb-2">Security</h3>

                    <button className="w-full p-4 bg-slate-900/50 border border-slate-800 rounded-2xl flex items-center justify-between group active:bg-slate-800 transition-colors">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-emerald-500/10 rounded-lg text-white">
                                <Shield className="h-5 w-5" />
                            </div>
                            <span className="font-medium text-white">Privacy Policy</span>
                        </div>
                        <span className="text-slate-600">→</span>
                    </button>

                    <button className="w-full p-4 bg-slate-900/50 border border-slate-800 rounded-2xl flex items-center justify-between group active:bg-slate-800 transition-colors">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-blue-500/10 rounded-lg text-white">
                                <Smartphone className="h-5 w-5" />
                            </div>
                            <span className="font-medium text-white">App Version</span>
                        </div>
                        <span className="text-xs text-slate-500">v1.2.0</span>
                    </button>
                </div>

                <button className="w-full flex items-center justify-center gap-2 py-4 border border-rose-500/20 font-bold rounded-2xl hover:bg-rose-500/10 transition-colors mt-8 text-white">
                    <LogOut className="h-5 w-5" />
                    <span>Log Out</span>
                </button>
            </div>
        </div>
    );
}
