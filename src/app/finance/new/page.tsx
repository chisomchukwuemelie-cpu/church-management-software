import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import {
    CreditCard,
    User,
    Calendar as CalendarIcon,
    DollarSign,
    FileText,
    ChevronLeft,
    Save,
    Banknote
} from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";

export default async function NewGivingPage() {
    const members = await prisma.member.findMany({
        orderBy: { firstName: 'asc' }
    });

    async function recordTransaction(formData: FormData) {
        "use server";

        const memberId = formData.get("memberId") as string;
        const amount = parseFloat(formData.get("amount") as string);
        const type = formData.get("type") as string; // TITHE, OFFERING, SPECIAL_PROJECT, etc.
        const paymentMethod = formData.get("paymentMethod") as string;
        const date = new Date(formData.get("date") as string);
        const description = formData.get("description") as string;

        await prisma.transaction.create({
            data: {
                amount,
                type,
                paymentMethod,
                date,
                description,
                memberId: memberId === "anonymous" ? null : memberId,
            }
        });

        redirect("/finance");
    }

    return (
        <div className="p-8 max-w-4xl mx-auto space-y-8 bg-[#0f172a] min-h-screen text-slate-200">
            {/* Header */}
            <div className="flex items-center gap-4">
                <Link href="/finance" className="p-2 hover:bg-slate-800 rounded-lg transition-colors text-slate-400 hover:text-white">
                    <ChevronLeft className="h-6 w-6" />
                </Link>
                <div>
                    <h1 className="text-3xl font-bold text-white tracking-tight">Record Giving</h1>
                    <p className="text-slate-400 mt-1">Log tithes, offerings, or special project contributions.</p>
                </div>
            </div>

            <form action={recordTransaction} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-900/50 border border-slate-800 p-8 rounded-2xl backdrop-blur-sm shadow-xl relative overflow-hidden">
                    {/* Subtle Gradient Accent */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 blur-3xl rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none" />

                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-400 flex items-center gap-2">
                            <DollarSign className="h-4 w-4 text-emerald-400" /> Amount
                        </label>
                        <div className="relative">
                            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 font-bold">$</div>
                            <input
                                name="amount"
                                type="number"
                                step="0.01"
                                required
                                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-8 pr-4 py-3 text-white text-xl font-bold focus:ring-2 focus:ring-emerald-500/50 outline-none transition-all placeholder:text-slate-700"
                                placeholder="0.00"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-400 flex items-center gap-2">
                            <User className="h-4 w-4 text-sky-400" /> Giver / Member
                        </label>
                        <select
                            name="memberId"
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-sky-500/50 outline-none transition-all"
                        >
                            <option value="anonymous">Anonymous / Guest</option>
                            {members.map(m => (
                                <option key={m.id} value={m.id}>{m.firstName} {m.lastName}</option>
                            ))}
                        </select>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-400 flex items-center gap-2">
                            <Banknote className="h-4 w-4 text-amber-400" /> Category (Fund)
                        </label>
                        <select
                            name="type"
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-amber-500/50 outline-none transition-all"
                        >
                            <option value="TITHE">Tithe</option>
                            <option value="OFFERING">General Offering</option>
                            <option value="THANKSGIVING">Thanksgiving</option>
                            <option value="BUILDING_FUND">Building Project</option>
                            <option value="WELFARE">Welfare / Charity</option>
                            <option value="MISSIONS">Missions & Outreach</option>
                            <option value="OTHER">Other</option>
                        </select>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-400 flex items-center gap-2">
                            <CreditCard className="h-4 w-4 text-purple-400" /> Payment Method
                        </label>
                        <select
                            name="paymentMethod"
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-purple-500/50 outline-none transition-all"
                        >
                            <option value="CASH">Cash</option>
                            <option value="TRANSFER">Online Transfer</option>
                            <option value="POS">Card (POS)</option>
                            <option value="CHECK">Check</option>
                        </select>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-400 flex items-center gap-2">
                            <CalendarIcon className="h-4 w-4 text-indigo-400" /> Date
                        </label>
                        <input
                            name="date"
                            type="date"
                            defaultValue={format(new Date(), "yyyy-MM-dd")}
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all"
                        />
                    </div>

                    <div className="md:col-span-2 space-y-2">
                        <label className="text-sm font-semibold text-slate-400 flex items-center gap-2">
                            <FileText className="h-4 w-4 text-slate-400" /> Notes / Description
                        </label>
                        <textarea
                            name="description"
                            rows={3}
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all placeholder:text-slate-700"
                            placeholder="Optional details about this contribution..."
                        />
                    </div>
                </div>

                <div className="flex justify-end gap-4">
                    <Link href="/finance" className="px-6 py-3 text-slate-400 hover:text-white font-medium transition-colors">
                        Cancel
                    </Link>
                    <button
                        type="submit"
                        className="px-10 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl shadow-lg shadow-emerald-500/25 font-bold transition-all hover:scale-105 flex items-center gap-2"
                    >
                        <Save className="h-5 w-5" />
                        Complete Giving Entry
                    </button>
                </div>
            </form>
        </div>
    );
}
