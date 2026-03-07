"use client";

import { useEffect, useState } from "react";
import {
    Users,
    Plus,
    Briefcase,
    Home,
    Search,
    MapPin,
    ArrowRight,
    QrCode,
    Copy,
    X,
    Loader2
} from "lucide-react";
import { useRouter } from "next/navigation";
import { getDepartments, getHomeCells, createDepartment, createHomeCell } from "@/app/actions/units";
import { setEntityQR } from "@/app/actions/qr";
import { toast } from "sonner";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { QRCodeSVG } from "qrcode.react";

export default function UnitsPage() {
    const [departments, setDepartments] = useState<any[]>([]);
    const [homeCells, setHomeCells] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<"DEPARTMENTS" | "HOMECELLS">("DEPARTMENTS");
    const [isCreating, setIsCreating] = useState(false);

    // Quick Add Form
    const [newName, setNewName] = useState("");
    const [newDesc, setNewDesc] = useState("");
    const [newWhatsappLink, setNewWhatsappLink] = useState("");

    // QR Code Modal
    const [qrModal, setQrModal] = useState<{ id: string; name: string; qrCode: string | null } | null>(null);
    const [generatingQR, setGeneratingQR] = useState(false);

    const generateDeptQR = async (deptId: string, deptName: string) => {
        setGeneratingQR(true);
        const code = `DEPT-${deptId.slice(0, 8)}-${Date.now().toString(36)}`;
        const res = await setEntityQR("DEPARTMENT", deptId, code);
        if (res.success) {
            toast.success(`QR code generated for ${deptName}`);
            setQrModal({ id: deptId, name: deptName, qrCode: code });
            loadData();
        } else {
            toast.error("Failed to generate QR code");
        }
        setGeneratingQR(false);
    };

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
        const tempWhatsapp = newWhatsappLink;

        let res;
        if (activeTab === "DEPARTMENTS") {
            res = await createDepartment(tempName, tempDesc, tempWhatsapp);
        } else {
            res = await createHomeCell(tempName, tempDesc);
        }

        if (res.success) {
            toast.success(`${activeTab === "DEPARTMENTS" ? "Department" : "Homecell"} created!`);
            setNewName("");
            setNewDesc("");
            setNewWhatsappLink("");
            router.refresh(); // Force Next.js to re-fetch server components/actions
            loadData();       // Re-fetch local state
        } else {
            toast.error(res.error || "Failed to create unit. Please try again.");
            // Restore input if failed
            setNewName(tempName);
            setNewDesc(tempDesc);
            setNewWhatsappLink(tempWhatsapp);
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
                        <form onSubmit={handleCreate} className="flex flex-col lg:flex-row gap-4 items-end">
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
                            {activeTab === "DEPARTMENTS" && (
                                <div className="flex-1 w-full space-y-1">
                                    <label className="text-xs font-bold text-slate-500 uppercase">WhatsApp Link (Opt)</label>
                                    <input
                                        value={newWhatsappLink}
                                        onChange={(e) => setNewWhatsappLink(e.target.value)}
                                        placeholder="https://chat.whatsapp.com/..."
                                        className="w-full px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-green-500 transition-all"
                                    />
                                </div>
                            )}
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
                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={() => {
                                                    if (dept.qrCode) {
                                                        setQrModal({ id: dept.id, name: dept.name, qrCode: dept.qrCode });
                                                    } else {
                                                        generateDeptQR(dept.id, dept.name);
                                                    }
                                                }}
                                                className={`p-2 rounded-lg transition-colors ${dept.qrCode ? 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100' : 'bg-slate-50 text-slate-400 hover:bg-slate-100 hover:text-slate-600'}`}
                                                title={dept.qrCode ? 'View QR Code' : 'Generate QR Code'}
                                            >
                                                <QrCode className="w-4 h-4" />
                                            </button>
                                            <button className="text-xs font-bold text-indigo-600 flex items-center gap-1 hover:underline">Manage <ArrowRight className="w-3 h-3" /></button>
                                        </div>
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

            {/* QR Code Modal */}
            {qrModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setQrModal(null)}>
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8 animate-in zoom-in-95 duration-200 space-y-6" onClick={e => e.stopPropagation()}>
                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="text-lg font-bold text-slate-900">{qrModal.name}</h3>
                                <p className="text-xs text-slate-500">Department QR Code for Check-in</p>
                            </div>
                            <button onClick={() => setQrModal(null)} className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
                                <X className="w-5 h-5 text-slate-400" />
                            </button>
                        </div>

                        <div className="flex flex-col items-center gap-4">
                            <div className="bg-white p-4 rounded-2xl border-2 border-slate-100 shadow-sm">
                                {qrModal.qrCode && (
                                    <QRCodeSVG value={`${typeof window !== 'undefined' ? window.location.origin : ''}/scan?t=${qrModal.qrCode}`} size={200} level="H" fgColor="#1e1b4b" />
                                )}
                            </div>
                            <p className="text-xs font-mono text-slate-500 bg-slate-50 px-4 py-2 rounded-lg">{qrModal.qrCode}</p>
                        </div>

                        <div className="space-y-3">
                            <p className="text-xs text-slate-500 font-medium">Print this QR code and place it at the department&apos;s meeting area. Members scan it when they arrive to automatically record attendance.</p>

                            <div className="flex gap-2">
                                <button
                                    onClick={() => {
                                        navigator.clipboard.writeText(qrModal.qrCode || "");
                                        toast.success("QR code copied!");
                                    }}
                                    className="flex-1 flex items-center justify-center gap-2 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-sm font-bold transition-colors"
                                >
                                    <Copy className="w-4 h-4" />
                                    Copy Code
                                </button>
                                <button
                                    onClick={() => window.print()}
                                    className="flex-1 flex items-center justify-center gap-2 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold transition-colors"
                                >
                                    Print QR
                                </button>
                            </div>

                            <a
                                href={`https://wa.me/?text=${encodeURIComponent(`Scan this QR code to check in to ${qrModal.name}: ${qrModal.qrCode}`)}`}
                                target="_blank"
                                rel="noopener"
                                className="flex items-center justify-center gap-2 py-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-xl text-sm font-bold transition-colors"
                            >
                                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" /></svg>
                                Share via WhatsApp
                            </a>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
