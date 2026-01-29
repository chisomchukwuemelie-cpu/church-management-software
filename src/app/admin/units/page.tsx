"use client";

import { useEffect, useState } from "react";
import {
    Users,
    Plus,
    Briefcase,
    Home,
    Search,
    MapPin,
    ArrowRight
} from "lucide-react";
import { useRouter } from "next/navigation";
import { getDepartments, getHomeCells, createDepartment, createHomeCell } from "@/app/actions/units";
import { toast } from "sonner";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export default function UnitsPage() {
    const [departments, setDepartments] = useState<any[]>([]);
    const [homeCells, setHomeCells] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<"DEPARTMENTS" | "HOMECELLS">("DEPARTMENTS");
    const [isCreating, setIsCreating] = useState(false);

    // Quick Add Form
    const [newName, setNewName] = useState("");
    const [newDesc, setNewDesc] = useState("");

    const loadData = async () => {
        setLoading(true);
        const [deps, cells] = await Promise.all([
            getDepartments(),
            getHomeCells()
        ]);
        setDepartments(deps);
        setHomeCells(cells);
        setLoading(false);
    };

    useEffect(() => {
        loadData();
    }, []);

    const router = useRouter(); // Import useRouter at top

    // Power-user feature: Press Enter to submit
    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleCreate(e as any);
        }
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newName.trim()) return;

        setIsCreating(true);

        // Optimistic clear to make UI feel responsive
        const tempName = newName;
        const tempDesc = newDesc;

        let res;
        if (activeTab === "DEPARTMENTS") {
            res = await createDepartment(tempName, tempDesc);
        } else {
            res = await createHomeCell(tempName, tempDesc);
        }

        if (res.success) {
            toast.success(`${activeTab === "DEPARTMENTS" ? "Department" : "Homecell"} created!`);
            setNewName("");
            setNewDesc("");
            router.refresh(); // Force Next.js to re-fetch server components/actions
            loadData();       // Re-fetch local state
        } else {
            toast.error(res.error || "Failed to create unit. Please try again.");
            // Restore input if failed
            setNewName(tempName);
        }
        setIsCreating(false);
    };

    return (
        <div className="p-6 max-w-[1600px] mx-auto space-y-8 animate-in fade-in duration-500">

            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900">Organization & Units</h1>
                    <p className="text-slate-500">Manage structure, departments, and small groups.</p>
                </div>
            </div>

            {/* Tabs & Actions */}
            <div className="flex flex-col md:flex-row gap-6 items-start">

                {/* Main Content Area */}
                <div className="flex-1 space-y-6 w-full">
                    <div className="flex items-center gap-4 border-b border-slate-200">
                        <button
                            onClick={() => setActiveTab("DEPARTMENTS")}
                            className={`pb-3 px-1 text-sm font-medium transition-all ${activeTab === "DEPARTMENTS" ? "text-indigo-600 border-b-2 border-indigo-600" : "text-slate-500 hover:text-slate-800"}`}
                        >
                            Departments ({departments.length})
                        </button>
                        <button
                            onClick={() => setActiveTab("HOMECELLS")}
                            className={`pb-3 px-1 text-sm font-medium transition-all ${activeTab === "HOMECELLS" ? "text-indigo-600 border-b-2 border-indigo-600" : "text-slate-500 hover:text-slate-800"}`}
                        >
                            Homecells ({homeCells.length})
                        </button>
                    </div>

                    {/* Quick Create Card */}
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                        <form onSubmit={handleCreate} className="flex flex-col md:flex-row gap-4 items-end">
                            <div className="flex-1 w-full space-y-1">
                                <label className="text-xs font-bold text-slate-500 uppercase">Unit Name</label>
                                <div className="relative">
                                    {activeTab === "DEPARTMENTS" ? <Briefcase className="absolute left-3 top-3 w-4 h-4 text-slate-400" /> : <Home className="absolute left-3 top-3 w-4 h-4 text-slate-400" />}
                                    <input
                                        required
                                        value={newName}
                                        onChange={(e) => setNewName(e.target.value)}
                                        placeholder={activeTab === "DEPARTMENTS" ? "e.g. Media Team" : "e.g. Downtown Cell"}
                                        className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                                    />
                                </div>
                            </div>
                            <div className="flex-1 w-full space-y-1">
                                <label className="text-xs font-bold text-slate-500 uppercase">{activeTab === "DEPARTMENTS" ? "Description (Opt)" : "Address/Location (Opt)"}</label>
                                <input
                                    value={newDesc}
                                    onChange={(e) => setNewDesc(e.target.value)}
                                    placeholder={activeTab === "DEPARTMENTS" ? "e.g. Handles all projection..." : "e.g. 123 Main St"}
                                    className="w-full px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={isCreating || !newName.trim()}
                                className="w-full md:w-auto px-6 py-2 bg-slate-900 text-white text-sm font-bold rounded-lg hover:bg-slate-800 transition-colors shadow-lg disabled:opacity-50"
                            >
                                {isCreating ? "Creating..." : "Create Unit"}
                            </button>
                        </form>
                    </div>

                    {/* Grid List */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {loading ? (
                            [...Array(3)].map((_, i) => <div key={i} className="h-40 bg-slate-100 rounded-2xl animate-pulse" />)
                        ) : activeTab === "DEPARTMENTS" ? (
                            departments.map(dept => (
                                <div key={dept.id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow group relative overflow-hidden">
                                    <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-50 rounded-bl-[100px] -mr-8 -mt-8 transition-transform group-hover:scale-110" />

                                    <div className="relative z-10 flex justify-between items-start mb-4">
                                        <div className="p-3 bg-indigo-50 rounded-xl text-indigo-600">
                                            <Briefcase className="w-6 h-6" />
                                        </div>
                                        <div className="text-right">
                                            <span className="text-2xl font-bold text-slate-900">{dept._count.members}</span>
                                            <p className="text-[10px] text-slate-500 font-bold uppercase">Members</p>
                                        </div>
                                    </div>

                                    <div className="relative z-10 mb-4 h-12">
                                        <h3 className="text-lg font-bold text-slate-900 leading-tight line-clamp-1">{dept.name}</h3>
                                        <p className="text-xs text-slate-500 line-clamp-2 mt-1">{dept.description || "No description provided."}</p>
                                    </div>

                                    <div className="relative z-10 flex items-center justify-between mt-6 pt-4 border-t border-slate-100">
                                        <div className="flex -space-x-2">
                                            {dept.members.map((m: any) => (
                                                <Avatar key={m.id} className="w-6 h-6 border bg-white border-white ring-1 ring-slate-100">
                                                    <AvatarFallback className="text-[8px] bg-slate-100 text-slate-600">{m.member.firstName[0]}</AvatarFallback>
                                                </Avatar>
                                            ))}
                                            {dept.members.length === 0 && <span className="text-xs text-slate-400 italic">No members yet for this department</span>}
                                        </div>
                                        <button className="text-xs font-bold text-indigo-600 flex items-center gap-1 hover:underline">Manage <ArrowRight className="w-3 h-3" /></button>
                                    </div>
                                </div>
                            ))
                        ) : (
                            homeCells.map(cell => (
                                <div key={cell.id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow group relative overflow-hidden">
                                    <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-50 rounded-bl-[100px] -mr-8 -mt-8 transition-transform group-hover:scale-110" />

                                    <div className="relative z-10 flex justify-between items-start mb-4">
                                        <div className="p-3 bg-emerald-50 rounded-xl text-emerald-600">
                                            <Home className="w-6 h-6" />
                                        </div>
                                        <div className="text-right">
                                            <span className="text-2xl font-bold text-slate-900">{cell._count.members}</span>
                                            <p className="text-[10px] text-slate-500 font-bold uppercase">Members</p>
                                        </div>
                                    </div>

                                    <div className="relative z-10 mb-4 h-12">
                                        <h3 className="text-lg font-bold text-slate-900 leading-tight line-clamp-1">{cell.name}</h3>
                                        <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                                            <MapPin className="w-3 h-3" />
                                            {cell.address || "No location set"}
                                        </p>
                                    </div>

                                    <div className="relative z-10 flex items-center justify-between mt-6 pt-4 border-t border-slate-100">
                                        <div className="flex -space-x-2">
                                            {cell.members.map((m: any) => (
                                                <Avatar key={m.id} className="w-6 h-6 border bg-white border-white ring-1 ring-slate-100">
                                                    <AvatarFallback className="text-[8px] bg-slate-100 text-slate-600">{m.firstName[0]}</AvatarFallback>
                                                </Avatar>
                                            ))}
                                            {cell.members.length === 0 && <span className="text-xs text-slate-400 italic">No members yet</span>}
                                        </div>
                                        <button className="text-xs font-bold text-emerald-600 flex items-center gap-1 hover:underline">Manage <ArrowRight className="w-3 h-3" /></button>
                                    </div>
                                </div>
                            ))
                        )}
                        {!loading && departments.length === 0 && activeTab === "DEPARTMENTS" && (
                            <div className="col-span-full py-12 text-center text-slate-400">
                                <p>No departments found. Create one above.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
