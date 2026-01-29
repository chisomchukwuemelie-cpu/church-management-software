
import { User, Mail, Phone, MapPin, ArrowLeft, Save } from "lucide-react";
import Link from "next/link";

export default function PersonalInfoPage() {
    return (
        <div className="max-w-md mx-auto min-h-screen bg-[#020617] text-slate-200 p-6">
            <Link href="/app/profile" className="flex items-center gap-2 text-indigo-400 mb-8">
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Profile</span>
            </Link>

            <div className="space-y-6">
                <div>
                    <h1 className="text-3xl font-bold text-white">Personal Info</h1>
                    <p className="text-slate-500 text-sm mt-1">Update your contact details.</p>
                </div>

                <div className="space-y-4">
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase">Full Name</label>
                        <div className="relative">
                            <User className="absolute left-4 top-3.5 h-5 w-5 text-slate-500" />
                            <input type="text" defaultValue="John Doe" className="w-full bg-slate-900 border border-slate-800 rounded-xl py-3 pl-12 pr-4 text-white focus:outline-none focus:border-indigo-500/50" />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase">Email Address</label>
                        <div className="relative">
                            <Mail className="absolute left-4 top-3.5 h-5 w-5 text-slate-500" />
                            <input type="email" defaultValue="john.doe@example.com" className="w-full bg-slate-900 border border-slate-800 rounded-xl py-3 pl-12 pr-4 text-white focus:outline-none focus:border-indigo-500/50" />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase">Phone Number</label>
                        <div className="relative">
                            <Phone className="absolute left-4 top-3.5 h-5 w-5 text-slate-500" />
                            <input type="tel" defaultValue="+1 (555) 000-0000" className="w-full bg-slate-900 border border-slate-800 rounded-xl py-3 pl-12 pr-4 text-white focus:outline-none focus:border-indigo-500/50" />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase">Address</label>
                        <div className="relative">
                            <MapPin className="absolute left-4 top-3.5 h-5 w-5 text-slate-500" />
                            <textarea defaultValue="123 Faith Street, Revival City" className="w-full bg-slate-900 border border-slate-800 rounded-xl py-3 pl-12 pr-4 text-white focus:outline-none focus:border-indigo-500/50 min-h-[100px]" />
                        </div>
                    </div>

                    <button className="w-full flex items-center justify-center gap-2 py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-2xl transition-colors mt-4">
                        <Save className="h-5 w-5" />
                        <span>Save Changes</span>
                    </button>
                </div>
            </div>
        </div>
    );
}
