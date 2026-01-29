import { prisma } from "@/lib/prisma";
import {
    Users,
    Home,
    Plus,
    Search,
    Users as UsersIcon,
    ChevronLeft,
    MapPin
} from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";

export default async function HouseholdsPage() {
    const households = await prisma.household.findMany({
        include: {
            _count: {
                select: { members: true }
            }
        },
        orderBy: { name: 'asc' }
    });

    async function createHousehold(formData: FormData) {
        "use server";
        const name = formData.get("name") as string;
        const address = formData.get("address") as string;

        await prisma.household.create({
            data: { name, address }
        });

        redirect("/people/households");
    }

    return (
        <div className="p-8 space-y-8 bg-[#0f172a] min-h-screen text-slate-200">
            {/* Header */}
            <div className="flex items-center gap-4">
                <Link href="/people" className="p-2 hover:bg-slate-800 rounded-lg transition-colors text-slate-400 hover:text-white">
                    <ChevronLeft className="h-6 w-6" />
                </Link>
                <div>
                    <h1 className="text-3xl font-bold text-white tracking-tight">Households</h1>
                    <p className="text-slate-400 mt-1">Manage families and shared addresses.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* List of Households */}
                <div className="lg:col-span-2 space-y-4">
                    <div className="relative mb-6">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                        <input
                            type="text"
                            placeholder="Search families..."
                            className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {households.length === 0 ? (
                            <div className="col-span-full py-12 text-center bg-slate-900/30 border border-slate-800 border-dashed rounded-2xl text-slate-500">
                                No households created yet.
                            </div>
                        ) : (
                            households.map((h) => (
                                <div key={h.id} className="p-6 bg-slate-900/50 border border-slate-800 rounded-2xl hover:border-slate-700 transition-all group">
                                    <div className="flex items-start justify-between mb-4">
                                        <div className="p-3 bg-indigo-600/10 text-indigo-400 rounded-xl">
                                            <Home className="h-6 w-6" />
                                        </div>
                                        <div className="flex items-center gap-1.5 px-3 py-1 bg-slate-950 rounded-full border border-slate-800 text-xs font-medium text-slate-400">
                                            <UsersIcon className="h-3 w-3" />
                                            {h._count.members} Members
                                        </div>
                                    </div>
                                    <h3 className="text-xl font-bold text-white mb-2 group-hover:text-indigo-400 transition-colors">{h.name}</h3>
                                    <div className="flex items-center gap-2 text-sm text-slate-500">
                                        <MapPin className="h-4 w-4 shrink-0" />
                                        <span className="truncate">{h.address || "No address provided"}</span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Quick Create Form */}
                <div className="space-y-6">
                    <div className="p-6 bg-slate-900/80 border border-indigo-500/20 rounded-2xl backdrop-blur-md shadow-2xl">
                        <h2 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                            <Plus className="h-5 w-5 text-indigo-500" /> New Household
                        </h2>
                        <form action={createHousehold} className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-400">Family Name</label>
                                <input
                                    name="name"
                                    required
                                    placeholder="e.g. The Adebayos"
                                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-400">Primary Address</label>
                                <textarea
                                    name="address"
                                    rows={3}
                                    placeholder="Full street address..."
                                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
                                />
                            </div>
                            <button className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold shadow-lg shadow-indigo-500/20 transition-all transform active:scale-95">
                                Create Family Group
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}
