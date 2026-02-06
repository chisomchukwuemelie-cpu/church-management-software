import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import {
    Send,
    Users,
    Filter,
    MessageSquare,
    FileText,
    ChevronLeft,
    Save,
    Clock,
    Zap
} from "lucide-react";
import Link from "next/link";

export default async function NewMessagePage() {
    // Fetch departments and groups for filtering
    const departments = await prisma.department.findMany({
        orderBy: { name: 'asc' }
    });

    async function handleSend(formData: FormData) {
        "use server";

        const { sendBroadcast } = await import("@/app/actions/communications");

        const recipientType = formData.get("recipientType") as string;
        const body = formData.get("body") as string;
        const recipientFilter = formData.get("recipientFilter") as string;

        await sendBroadcast({ type: "SMS", recipients: recipientType, message: body });
        redirect("/sms");
    }

    return (
        <div className="p-8 max-w-4xl mx-auto space-y-8 bg-[#0f172a] min-h-screen text-slate-200">
            {/* Header */}
            <div className="flex items-center gap-4">
                <Link href="/sms" className="p-2 hover:bg-slate-800 rounded-lg transition-colors text-slate-400 hover:text-white">
                    <ChevronLeft className="h-6 w-6" />
                </Link>
                <div>
                    <h1 className="text-3xl font-bold text-white tracking-tight">Compose Blast</h1>
                    <p className="text-slate-400 mt-1">Send a new SMS or Email to your selected audience.</p>
                </div>
            </div>

            <form action={handleSend} className="space-y-6">
                <div className="grid grid-cols-1 gap-8 bg-slate-900/50 border border-slate-800 p-8 rounded-2xl backdrop-blur-sm shadow-xl relative overflow-hidden">
                    {/* Subtle Gradient Accent */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/5 blur-3xl rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none" />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-400 flex items-center gap-2">
                                    <Users className="h-4 w-4 text-blue-400" /> Send To
                                </label>
                                <select
                                    name="recipientType"
                                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-blue-500/50 outline-none transition-all"
                                >
                                    <option value="ALL">Entire Congregation</option>
                                    <option value="DEPARTMENT">Specific Department</option>
                                    <option value="YOUTH">Teen / Youth Ministry</option>
                                    <option value="VISITORS">New Visitors (Last 30 Days)</option>
                                    <option value="INDIVIDUAL">Single Individual</option>
                                </select>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-400 flex items-center gap-2">
                                    <Filter className="h-4 w-4 text-slate-500" /> Group Filter
                                </label>
                                <select
                                    name="recipientFilter"
                                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-blue-500/50 outline-none transition-all"
                                >
                                    <option value="">None / Select Group</option>
                                    {departments.map(d => (
                                        <option key={d.id} value={d.id}>{d.name}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="bg-slate-950/50 border border-slate-800 p-6 rounded-2xl space-y-4">
                            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                                <Zap className="h-3 w-3 text-amber-500" /> Sending Speed
                            </h3>
                            <div className="space-y-2">
                                <p className="text-sm text-slate-300">Your message will reach approximately <span className="text-white font-bold">420 people</span> instantly.</p>
                                <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                                    <div className="h-full bg-blue-500 w-[75%]" />
                                </div>
                                <p className="text-[10px] text-slate-500 italic">Estimated delivery: Less than 1 minute</p>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-400 flex items-center gap-2">
                            <MessageSquare className="h-4 w-4 text-emerald-400" /> Message Body
                        </label>
                        <div className="relative">
                            <textarea
                                name="body"
                                required
                                rows={6}
                                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-4 text-white focus:ring-2 focus:ring-blue-500/50 outline-none transition-all placeholder:text-slate-700 font-mono text-sm"
                                placeholder="Enter your message here..."
                            />
                            <div className="absolute bottom-4 right-4 text-[10px] font-bold text-slate-600 uppercase tracking-widest">
                                0 / 160 Characters
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 p-4 bg-blue-500/5 rounded-xl border border-blue-500/10">
                        <Clock className="h-5 w-5 text-blue-400" />
                        <div className="text-sm">
                            <p className="text-slate-200 font-medium">Schedule for later?</p>
                            <p className="text-xs text-slate-500">Pick a specific date and time to broadcast your message.</p>
                        </div>
                    </div>
                </div>

                <div className="flex justify-end gap-4">
                    <Link href="/sms" className="px-6 py-3 text-slate-400 hover:text-white font-medium transition-colors">
                        Cancel
                    </Link>
                    <button
                        type="submit"
                        className="px-10 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl shadow-lg shadow-blue-500/25 font-bold transition-all hover:scale-105 flex items-center gap-2"
                    >
                        <Send className="h-5 w-5" />
                        Send Blast
                    </button>
                </div>
            </form>
        </div>
    );
}
