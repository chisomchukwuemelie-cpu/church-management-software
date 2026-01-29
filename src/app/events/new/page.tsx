
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import {
    Calendar,
    Clock,
    Music,
    Users,
    ChevronLeft,
    Save,
    MapPin,
    LayoutTemplate
} from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";

export default async function NewServicePage() {
    async function createService(formData: FormData) {
        "use server";

        const name = formData.get("name") as string;
        const date = new Date(formData.get("date") as string);
        const time = formData.get("time") as string;
        // Combine date and time
        const eventDate = new Date(`${formData.get("date")}T${time}`);

        const type = formData.get("type") as string;
        const description = formData.get("description") as string;
        const location = formData.get("location") as string;

        await prisma.event.create({
            data: {
                name,
                date: eventDate,
                type,
                description,
                location: location || "Main Sanctuary"
            }
        });

        redirect("/events");
    }

    return (
        <div className="p-8 max-w-5xl mx-auto space-y-8 bg-[#0f172a] min-h-screen text-slate-200">
            {/* Header */}
            <div className="flex items-center gap-4">
                <Link href="/events" className="p-2 hover:bg-slate-800 rounded-lg transition-colors text-slate-400 hover:text-white">
                    <ChevronLeft className="h-6 w-6" />
                </Link>
                <div>
                    <h1 className="text-3xl font-bold text-white tracking-tight">Plan New Service</h1>
                    <p className="text-slate-400 mt-1">Create a new service flow, rehearsal, or event.</p>
                </div>
            </div>

            <form action={createService} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column: Core Details */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-slate-900/50 border border-slate-800 p-8 rounded-2xl backdrop-blur-sm shadow-xl space-y-6">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-400 flex items-center gap-2">
                                <LayoutTemplate className="h-4 w-4" /> Service Name
                            </label>
                            <input
                                name="name"
                                required
                                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-pink-500/50 outline-none transition-all placeholder:text-slate-600 font-bold text-lg"
                                placeholder="e.g., Sunday Celebration Service"
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-400 flex items-center gap-2">
                                    <Calendar className="h-4 w-4" /> Date
                                </label>
                                <input
                                    name="date"
                                    type="date"
                                    required
                                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white focus:ring-2 focus:ring-pink-500/50 outline-none transition-all"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-400 flex items-center gap-2">
                                    <Clock className="h-4 w-4" /> Time
                                </label>
                                <input
                                    name="time"
                                    type="time"
                                    required
                                    defaultValue="09:00"
                                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white focus:ring-2 focus:ring-pink-500/50 outline-none transition-all"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-400 flex items-center gap-2">
                                <MapPin className="h-4 w-4" /> Location / Venue
                            </label>
                            <select
                                name="location"
                                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white focus:ring-2 focus:ring-pink-500/50 outline-none transition-all"
                            >
                                <option value="Main Sanctuary">Main Sanctuary</option>
                                <option value="Youth Hall">Youth Hall (The Upper Room)</option>
                                <option value="Kids Church">Kids Church</option>
                                <option value="Online Only">Online Only (Stream)</option>
                                <option value="Off-site">Off-site / Outreach</option>
                            </select>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-400">Description / Theme</label>
                            <textarea
                                name="description"
                                rows={4}
                                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-pink-500/50 outline-none transition-all placeholder:text-slate-600"
                                placeholder="Service theme, key scriptures, or notes..."
                            />
                        </div>
                    </div>
                </div>

                {/* Right Column: Templates & Settings */}
                <div className="space-y-6">
                    <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-2xl shadow-lg">
                        <h3 className="font-bold text-white mb-4">Service Type</h3>
                        <div className="space-y-3">
                            {[
                                { id: "SUNDAY_SERVICE", label: "Sunday Service", icon: Users },
                                { id: "MIDWEEK", label: "Midweek Service", icon: Calendar },
                                { id: "WORSHIP_NIGHT", label: "Worship Night", icon: Music },
                                { id: "SPECIAL", label: "Special Event", icon: LayoutTemplate },
                            ].map((t) => (
                                <label key={t.id} className="flex items-center gap-3 p-3 rounded-xl border border-slate-800 bg-slate-950/50 cursor-pointer hover:border-pink-500/50 hover:bg-slate-800 transition-all">
                                    <input type="radio" name="type" value={t.id} defaultChecked={t.id === "SUNDAY_SERVICE"} className="accent-pink-600" />
                                    <t.icon className="h-4 w-4 text-slate-400" />
                                    <span className="text-sm font-medium text-slate-200">{t.label}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    <div className="p-6 bg-gradient-to-br from-pink-900/20 to-purple-900/20 border border-pink-500/20 rounded-2xl">
                        <h4 className="font-bold text-pink-200 mb-2">Automations</h4>
                        <ul className="space-y-2 text-sm text-pink-200/60">
                            <li className="flex items-center gap-2">
                                <input type="checkbox" defaultChecked className="accent-pink-500 rounded" />
                                <span>Generate basic Run Sheet</span>
                            </li>
                            <li className="flex items-center gap-2">
                                <input type="checkbox" defaultChecked className="accent-pink-500 rounded" />
                                <span>Notify Worship Team</span>
                            </li>
                            <li className="flex items-center gap-2">
                                <input type="checkbox" defaultChecked className="accent-pink-500 rounded" />
                                <span>Create Calendar Event</span>
                            </li>
                        </ul>
                    </div>

                    <button
                        type="submit"
                        className="w-full py-4 bg-pink-600 hover:bg-pink-500 text-white rounded-xl shadow-lg shadow-pink-500/25 font-bold transition-all hover:scale-[1.02] flex items-center justify-center gap-2"
                    >
                        <Save className="h-5 w-5" />
                        Create Service
                    </button>
                    <Link href="/events" className="block w-full text-center py-2 text-slate-500 text-sm hover:text-slate-300">
                        Cancel
                    </Link>
                </div>
            </form>
        </div>
    );
}
