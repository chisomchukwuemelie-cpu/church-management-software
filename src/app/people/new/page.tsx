import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import {
    User,
    Mail,
    Phone,
    MapPin,
    Calendar as CalendarIcon,
    Users,
    ChevronLeft,
    Save
} from "lucide-react";
import Link from "next/link";

export default async function NewPersonPage() {
    const households = await prisma.household.findMany({
        orderBy: { name: 'asc' }
    });

    async function createMember(formData: FormData) {
        "use server";

        const firstName = formData.get("firstName") as string;
        const lastName = formData.get("lastName") as string;
        const email = formData.get("email") as string;
        const phone = formData.get("phone") as string;
        const address = formData.get("address") as string;
        const status = formData.get("status") as string;
        const gender = formData.get("gender") as string;
        const householdId = formData.get("householdId") as string;

        await prisma.member.create({
            data: {
                firstName,
                lastName,
                email: email || null,
                phone: phone || null,
                address: address || null,
                status,
                gender: gender || null,
                householdId: householdId === "none" ? null : householdId,
            }
        });

        redirect("/people");
    }

    return (
        <div className="p-8 max-w-4xl mx-auto space-y-8 bg-[#0f172a] min-h-screen text-slate-200">
            {/* Header */}
            <div className="flex items-center gap-4">
                <Link href="/people" className="p-2 hover:bg-slate-800 rounded-lg transition-colors text-slate-400 hover:text-white">
                    <ChevronLeft className="h-6 w-6" />
                </Link>
                <div>
                    <h1 className="text-3xl font-bold text-white tracking-tight">Add New Person</h1>
                    <p className="text-slate-400 mt-1">Register a new member or visitor to the congregation.</p>
                </div>
            </div>

            <form action={createMember} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-900/50 border border-slate-800 p-8 rounded-2xl backdrop-blur-sm shadow-xl">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-400 flex items-center gap-2">
                            <User className="h-4 w-4" /> First Name
                        </label>
                        <input
                            name="firstName"
                            required
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all placeholder:text-slate-600"
                            placeholder="First Name"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-400 flex items-center gap-2">
                            <User className="h-4 w-4" /> Last Name
                        </label>
                        <input
                            name="lastName"
                            required
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all placeholder:text-slate-600"
                            placeholder="Last Name"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-400 flex items-center gap-2">
                            <Mail className="h-4 w-4" /> Email Address
                        </label>
                        <input
                            name="email"
                            type="email"
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all placeholder:text-slate-600"
                            placeholder="email@ministry.org"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-400 flex items-center gap-2">
                            <Phone className="h-4 w-4" /> Phone Number
                        </label>
                        <input
                            name="phone"
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all placeholder:text-slate-600"
                            placeholder="+000 000 0000"
                        />
                    </div>
                    <div className="md:col-span-2 space-y-2">
                        <label className="text-sm font-medium text-slate-400 flex items-center gap-2">
                            <MapPin className="h-4 w-4" /> Home Address
                        </label>
                        <textarea
                            name="address"
                            rows={2}
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all placeholder:text-slate-600"
                            placeholder="123 Grace Street, City, State"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-400 flex items-center gap-2">
                            <Users className="h-4 w-4" /> Membership Status
                        </label>
                        <select
                            name="status"
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all"
                        >
                            <option value="VISITOR">Visitor (First-time)</option>
                            <option value="MEMBER">Full Member</option>
                            <option value="WORKER">Church Worker</option>
                            <option value="LEADER">Ministry Leader</option>
                        </select>
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-400 flex items-center gap-2">
                            <Users className="h-4 w-4" /> Household (Family)
                        </label>
                        <select
                            name="householdId"
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all"
                        >
                            <option value="none">Not Linked to Household</option>
                            {households.map(h => (
                                <option key={h.id} value={h.id}>{h.name}</option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="flex justify-end gap-4">
                    <Link href="/people" className="px-6 py-2.5 text-slate-400 hover:text-white font-medium transition-colors">
                        Cancel
                    </Link>
                    <button
                        type="submit"
                        className="px-8 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl shadow-lg shadow-indigo-500/25 font-bold transition-all hover:scale-105 flex items-center gap-2"
                    >
                        <Save className="h-5 w-5" />
                        Save Person
                    </button>
                </div>
            </form>
        </div>
    );
}
