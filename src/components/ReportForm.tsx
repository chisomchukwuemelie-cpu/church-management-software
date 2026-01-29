"use client";

import { useState } from "react";
import { Loader2, Calendar, Save } from "lucide-react";

export function ReportForm({ onSuccess }: { onSuccess: () => void }) {
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        date: new Date().toISOString().split("T")[0],
        serviceType: "SUNDAY_SERVICE",
        menCount: "",
        womenCount: "",
        childrenCount: "",
        firstTimers: "",
        secondTimers: "",
        newConverts: "",
        notes: ""
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const res = await fetch("/api/reports", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });

            if (res.ok) {
                setFormData({
                    date: new Date().toISOString().split("T")[0],
                    serviceType: "SUNDAY_SERVICE",
                    menCount: "",
                    womenCount: "",
                    childrenCount: "",
                    firstTimers: "",
                    secondTimers: "",
                    newConverts: "",
                    notes: ""
                });
                onSuccess();
            } else {
                alert("Failed to save report.");
            }
        } catch (error) {
            console.error(error);
            alert("Error saving report.");
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Service Details */}
                <div className="space-y-4">
                    <h3 className="font-semibold text-slate-700 flex items-center gap-2">
                        <Calendar size={18} /> Service Details
                    </h3>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-medium text-slate-500 uppercase">Date</label>
                            <input
                                type="date"
                                name="date"
                                required
                                value={formData.date}
                                onChange={handleChange}
                                className="p-2 border rounded-lg focus:ring-2 focus:ring-primary/20 outline-none"
                            />
                        </div>
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-medium text-slate-500 uppercase">Service Type</label>
                            <select
                                name="serviceType"
                                value={formData.serviceType}
                                onChange={handleChange}
                                className="p-2 border rounded-lg focus:ring-2 focus:ring-primary/20 outline-none bg-white"
                            >
                                <option value="SUNDAY_SERVICE">Sunday Service</option>
                                <option value="MIDWEEK_SERVICE">Midweek Service</option>
                                <option value="SPECIAL_EVENT">Special Event</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Attendance Breakdown */}
                <div className="space-y-4">
                    <h3 className="font-semibold text-slate-700">Attendance Breakdown</h3>
                    <div className="grid grid-cols-3 gap-3">
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-medium text-slate-500 uppercase">Men</label>
                            <input
                                type="number"
                                name="menCount"
                                placeholder="0"
                                value={formData.menCount}
                                onChange={handleChange}
                                className="p-2 border rounded-lg focus:ring-2 focus:ring-primary/20 outline-none"
                            />
                        </div>
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-medium text-slate-500 uppercase">Women</label>
                            <input
                                type="number"
                                name="womenCount"
                                placeholder="0"
                                value={formData.womenCount}
                                onChange={handleChange}
                                className="p-2 border rounded-lg focus:ring-2 focus:ring-primary/20 outline-none"
                            />
                        </div>
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-medium text-slate-500 uppercase">Children</label>
                            <input
                                type="number"
                                name="childrenCount"
                                placeholder="0"
                                value={formData.childrenCount}
                                onChange={handleChange}
                                className="p-2 border rounded-lg focus:ring-2 focus:ring-primary/20 outline-none"
                            />
                        </div>
                    </div>
                </div>

                {/* Visitor Flow */}
                <div className="space-y-4">
                    <h3 className="font-semibold text-slate-700">Visitor & Growth</h3>
                    <div className="grid grid-cols-3 gap-3">
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-medium text-slate-500 uppercase">1st Timers</label>
                            <input
                                type="number"
                                name="firstTimers"
                                placeholder="0"
                                value={formData.firstTimers}
                                onChange={handleChange}
                                className="p-2 border rounded-lg focus:ring-2 focus:ring-amber-500/20 outline-none border-amber-200"
                            />
                        </div>
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-medium text-slate-500 uppercase">2nd Timers</label>
                            <input
                                type="number"
                                name="secondTimers"
                                placeholder="0"
                                value={formData.secondTimers}
                                onChange={handleChange}
                                className="p-2 border rounded-lg focus:ring-2 focus:ring-blue-500/20 outline-none border-blue-200"
                            />
                        </div>
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-medium text-slate-500 uppercase">New Converts</label>
                            <input
                                type="number"
                                name="newConverts"
                                placeholder="0"
                                value={formData.newConverts}
                                onChange={handleChange}
                                className="p-2 border rounded-lg focus:ring-2 focus:ring-emerald-500/20 outline-none border-emerald-200"
                            />
                        </div>
                    </div>
                </div>

                <div className="md:col-span-2">
                    <label className="text-xs font-medium text-slate-500 uppercase block mb-1.5">Additional Notes</label>
                    <textarea
                        name="notes"
                        rows={2}
                        placeholder="Any special remarks..."
                        value={formData.notes}
                        onChange={handleChange}
                        className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary/20 outline-none resize-none"
                    />
                </div>
            </div>

            <div className="flex justify-end pt-4 border-t">
                <button
                    type="submit"
                    disabled={loading}
                    className="bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-2.5 rounded-xl font-medium flex items-center gap-2 transition-all shadow-lg shadow-primary/20"
                >
                    {loading ? <Loader2 className="animate-spin" /> : <Save size={18} />}
                    Save Report
                </button>
            </div>
        </form>
    );
}
