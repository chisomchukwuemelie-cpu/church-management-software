"use client";

import { useState, useEffect } from "react";
import { ArrowLeft, Save, Sparkles, User, Mail, Phone, Calendar } from "lucide-react";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import { getPerson, updatePerson } from "@/app/actions/people";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { format } from "date-fns";

export default function EditPersonPage() {
    const router = useRouter();
    const params = useParams();
    const id = params.id as string;

    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [formData, setFormData] = useState({
        title: "",
        firstName: "",
        lastName: "",
        middleName: "",
        email: "",
        phone: "",
        gender: "",
        status: "VISITOR",
        isVIP: false,
        occupation: "",
        maritalStatus: "",
        dob: "",
        anniversary: "",
        address: "",
        city: "",
        state: "",
        previousChurch: ""
    });

    useEffect(() => {
        const loadData = async () => {
            if (!id) return;
            try {
                const person = await getPerson(id);
                if (!person) {
                    toast.error("Person not found");
                    router.push("/admin/people");
                    return;
                }

                // Format dates for input[type=date]
                const formatDateInvalid = (d: any) => d ? format(new Date(d), "yyyy-MM-dd") : "";

                setFormData({
                    title: person.title || "",
                    firstName: person.firstName || "",
                    lastName: person.lastName || "",
                    middleName: person.middleName || "",
                    email: person.email || "",
                    phone: person.phone || "",
                    gender: person.gender || "",
                    status: person.status || "VISITOR",
                    isVIP: person.isVIP || false,
                    occupation: person.occupation || "",
                    maritalStatus: person.maritalStatus || "",
                    dob: formatDateInvalid(person.dob),
                    anniversary: formatDateInvalid(person.anniversary),
                    address: person.address || "",
                    city: person.city || "",
                    state: person.state || "",
                    previousChurch: person.previousChurch || ""
                });
            } catch (error) {
                console.error(error);
                toast.error("Failed to load person");
            } finally {
                setIsLoading(false);
            }
        };
        loadData();
    }, [id, router]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData(prev => ({
            ...prev,
            [e.target.name]: e.target.value
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);

        // Convert empty strings to null for optional fields if needed, 
        // or just let Prisma handle it (empty string might be valid for text)
        // For dates, empty string '' needs to be handled if we passed them to updatePerson.
        // Prisma update expectation:
        const payload: any = { ...formData };
        if (!payload.dob) payload.dob = null;
        if (!payload.anniversary) payload.anniversary = null;
        if (payload.dob) payload.dob = new Date(payload.dob);
        if (payload.anniversary) payload.anniversary = new Date(payload.anniversary);

        const res = await updatePerson(id, payload);

        if (res.success) {
            toast.success("Person updated successfully");
            router.push(`/admin/people/${id}`);
        } else {
            toast.error(res.error || "Failed to update person");
            setIsSaving(false);
        }
    };

    if (isLoading) {
        return <div className="min-h-screen flex items-center justify-center text-slate-500">Loading...</div>;
    }

    return (
        <div className="min-h-screen bg-slate-50/50 p-6 flex justify-center pb-20">
            <div className="w-full max-w-2xl space-y-6">

                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <Link href={`/admin/people/${id}`} className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-indigo-600 mb-2 transition-colors">
                            <ArrowLeft className="w-4 h-4" />
                            Cancel & Back
                        </Link>
                        <h1 className="text-2xl font-bold text-slate-900">Edit Person</h1>
                    </div>
                </div>

                {/* Form Card */}
                <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                    <form onSubmit={handleSubmit} className="p-8 space-y-8">

                        {/* Identity Section */}
                        <div className="space-y-4">
                            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                                <User className="w-4 h-4 text-indigo-500" />
                                Basic Identity
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-xs font-semibold text-slate-500 uppercase">Title</label>
                                    <select
                                        name="title"
                                        value={formData.title}
                                        onChange={handleChange}
                                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-indigo-500"
                                    >
                                        <option value="">Select...</option>
                                        <option value="Mr">Mr.</option>
                                        <option value="Mrs">Mrs.</option>
                                        <option value="Ms">Ms.</option>
                                        <option value="Dr">Dr.</option>
                                        <option value="Pastor">Pastor</option>
                                    </select>
                                </div>
                                <div></div> {/* Spacer */}

                                <div className="space-y-2">
                                    <label className="text-xs font-semibold text-slate-500 uppercase">First Name <span className="text-red-500">*</span></label>
                                    <input
                                        required
                                        name="firstName"
                                        value={formData.firstName}
                                        onChange={handleChange}
                                        type="text"
                                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-indigo-500 focus:bg-white transition-colors"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-semibold text-slate-500 uppercase">Last Name <span className="text-red-500">*</span></label>
                                    <input
                                        required
                                        name="lastName"
                                        value={formData.lastName}
                                        onChange={handleChange}
                                        type="text"
                                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-indigo-500 focus:bg-white transition-colors"
                                    />
                                </div>
                            </div>
                        </div>

                        <hr className="border-slate-100" />

                        {/* Contact Section */}
                        <div className="space-y-4">
                            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                                <Mail className="w-4 h-4 text-indigo-500" />
                                Contact Details
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-xs font-semibold text-slate-500 uppercase">Email Address</label>
                                    <input
                                        name="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        type="email"
                                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-indigo-500 focus:bg-white transition-colors"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-semibold text-slate-500 uppercase">Phone Number</label>
                                    <input
                                        name="phone"
                                        value={formData.phone}
                                        onChange={handleChange}
                                        type="tel"
                                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-indigo-500 focus:bg-white transition-colors"
                                    />
                                </div>
                            </div>
                        </div>

                        <hr className="border-slate-100" />

                        {/* Status Section */}
                        <div className="space-y-4">
                            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                                <Sparkles className="w-4 h-4 text-indigo-500" />
                                Membership Status
                            </h2>
                            <div className="grid grid-cols-2 gap-4">
                                {["VISITOR", "MEMBER", "REGULAR"].map((status) => (
                                    <div
                                        key={status}
                                        onClick={() => setFormData(prev => ({ ...prev, status }))}
                                        className={cn(
                                            "cursor-pointer p-4 rounded-xl border transition-all text-center",
                                            formData.status === status
                                                ? "border-indigo-500 bg-indigo-50 text-indigo-700 ring-2 ring-indigo-500/20"
                                                : "border-slate-200 hover:border-indigo-200 hover:bg-slate-50"
                                        )}
                                    >
                                        <p className="font-bold text-sm">{status}</p>
                                    </div>
                                ))}
                            </div>

                            <div className="pt-2">
                                <label className="flex items-center gap-3 p-4 border border-slate-200 rounded-xl hover:bg-slate-50 cursor-pointer transition-colors group">
                                    <input
                                        type="checkbox"
                                        name="isVIP"
                                        checked={(formData as any).isVIP || false}
                                        onChange={(e) => setFormData(prev => ({ ...prev, isVIP: e.target.checked }))}
                                        className="w-5 h-5 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500"
                                    />
                                    <div>
                                        <p className="font-bold text-slate-900 text-sm group-hover:text-indigo-700">VIP / Leadership Status</p>
                                        <p className="text-xs text-slate-500">Exclude from attrition risk & retention alerts.</p>
                                    </div>
                                </label>
                            </div>
                        </div>

                        <hr className="border-slate-100" />

                        {/* Personal Details (Occupation, Marital) */}
                        <div className="space-y-4">
                            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                                <User className="w-4 h-4 text-indigo-500" />
                                Personal Details
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-xs font-semibold text-slate-500 uppercase">Occupation / Skills</label>
                                    <input
                                        name="occupation"
                                        value={formData.occupation}
                                        onChange={handleChange}
                                        type="text"
                                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-indigo-500 transition-colors"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-semibold text-slate-500 uppercase">Marital Status</label>
                                    <select
                                        name="maritalStatus"
                                        value={formData.maritalStatus}
                                        onChange={handleChange}
                                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-indigo-500"
                                    >
                                        <option value="">Select...</option>
                                        <option value="SINGLE">Single</option>
                                        <option value="MARRIED">Married</option>
                                        <option value="DIVORCED">Divorced</option>
                                        <option value="WIDOWED">Widowed</option>
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-semibold text-slate-500 uppercase">Date of Birth</label>
                                    <input
                                        name="dob"
                                        value={formData.dob}
                                        onChange={handleChange}
                                        type="date"
                                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-indigo-500 transition-colors"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-semibold text-slate-500 uppercase">Anniversary (if married)</label>
                                    <input
                                        name="anniversary"
                                        value={formData.anniversary}
                                        onChange={handleChange}
                                        type="date"
                                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-indigo-500 transition-colors"
                                    />
                                </div>
                            </div>
                        </div>

                        <hr className="border-slate-100" />

                        {/* Address Section */}
                        <div className="space-y-4">
                            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                                <Calendar className="w-4 h-4 text-indigo-500" />
                                Residential Address
                            </h2>
                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <label className="text-xs font-semibold text-slate-500 uppercase">Street Address</label>
                                    <input
                                        name="address"
                                        value={formData.address}
                                        onChange={handleChange}
                                        type="text"
                                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-indigo-500 transition-colors"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-xs font-semibold text-slate-500 uppercase">City</label>
                                        <input
                                            name="city"
                                            value={formData.city}
                                            onChange={handleChange}
                                            type="text"
                                            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-indigo-500"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-semibold text-slate-500 uppercase">State</label>
                                        <input
                                            name="state"
                                            value={formData.state}
                                            onChange={handleChange}
                                            type="text"
                                            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-indigo-500"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <hr className="border-slate-100" />

                        {/* Spiritual Background */}
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-xs font-semibold text-slate-500 uppercase">Previous Church Background</label>
                                <input
                                    name="previousChurch"
                                    value={formData.previousChurch}
                                    onChange={handleChange}
                                    type="text"
                                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-indigo-500 transition-colors"
                                />
                            </div>
                        </div>

                        {/* Submit Button */}
                        <div className="pt-4">
                            <button
                                type="submit"
                                disabled={isSaving}
                                className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/20 active:scale-[0.99] transition-all disabled:opacity-70 flex items-center justify-center gap-2"
                            >
                                {isSaving ? "Saving..." : (
                                    <>
                                        <Save className="w-5 h-5" />
                                        Save Changes
                                    </>
                                )}
                            </button>
                        </div>

                    </form>
                </div>
            </div>
        </div>
    );
}
