"use client";

import { useState, useTransition } from "react";
import { Loader2, X } from "lucide-react";
import { createEvent } from "@/app/actions/events";
import { toast } from "sonner";
import { format } from "date-fns";

interface CreateEventDialogProps {
    isOpen: boolean;
    onClose: () => void;
    defaultDate?: Date;
}

export default function CreateEventDialog({ isOpen, onClose, defaultDate }: CreateEventDialogProps) {
    const [isPending, startTransition] = useTransition();

    // Form State
    const [name, setName] = useState("");
    const [type, setType] = useState("SERVICE");
    const [date, setDate] = useState(defaultDate ? format(defaultDate, "yyyy-MM-dd") : "");
    const [time, setTime] = useState("09:00");
    const [location, setLocation] = useState("");
    const [description, setDescription] = useState("");

    if (!isOpen) return null;

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        startTransition(async () => {
            const dateTimeString = `${date}T${time}:00`;
            const eventDate = new Date(dateTimeString);

            const result = await createEvent({
                name,
                type,
                date: eventDate,
                location,
                description
            });

            if (result.success) {
                toast.success("Event created successfully");
                // Reset and close
                setName("");
                setDescription("");
                setLocation("");
                onClose();
            } else {
                toast.error(result.error || "Failed to create event");
            }
        });
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200" onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-center p-4 border-b border-slate-100">
                    <h3 className="font-semibold text-lg text-slate-900">New Event</h3>
                    <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-100 text-slate-500 transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-5 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Event Name</label>
                        <input
                            required
                            placeholder="e.g. Sunday Service"
                            value={name}
                            onChange={e => setName(e.target.value)}
                            className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Type</label>
                            <select
                                value={type}
                                onChange={e => setType(e.target.value)}
                                className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                            >
                                <option value="SERVICE">Service</option>
                                <option value="MEETING">Meeting</option>
                                <option value="REHEARSAL">Rehearsal</option>
                                <option value="OUTREACH">Outreach</option>
                                <option value="PROGRAM">Program</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Location</label>
                            <input
                                placeholder="e.g. Main Hall"
                                value={location}
                                onChange={e => setLocation(e.target.value)}
                                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Date</label>
                            <input
                                type="date"
                                required
                                value={date}
                                onChange={e => setDate(e.target.value)}
                                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Time</label>
                            <input
                                type="time"
                                required
                                value={time}
                                onChange={e => setTime(e.target.value)}
                                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                        <textarea
                            rows={3}
                            placeholder="Add details..."
                            value={description}
                            onChange={e => setDescription(e.target.value)}
                            className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all resize-none"
                        />
                    </div>

                    <div className="pt-2 flex justify-end gap-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 rounded-lg"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isPending}
                            className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg disabled:opacity-50 flex items-center gap-2 shadow-lg shadow-indigo-500/20"
                        >
                            {isPending && <Loader2 className="w-4 h-4 animate-spin" />}
                            Create Event
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
