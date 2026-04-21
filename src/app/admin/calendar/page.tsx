"use client";

import { useState, useEffect } from "react";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths, parseISO } from "date-fns";
import { ChevronLeft, ChevronRight, Plus, Calendar as CalendarIcon, Clock, MapPin, QrCode, Copy, X } from "lucide-react";
import { getCalendarEvents } from "@/app/actions/calendar";
import { setEntityQR } from "@/app/actions/qr";
import CreateEventDialog from "@/components/admin/calendar/CreateEventDialog";
import CreateAppointmentDialog from "@/components/admin/calendar/CreateAppointmentDialog";
import PendingRequestsList from "@/components/admin/calendar/PendingRequestsList";
import { QRCodeSVG } from "qrcode.react";
import { toast } from "sonner";

export default function CalendarPage() {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [events, setEvents] = useState<any[]>([]);
    const [appointments, setAppointments] = useState<any[]>([]);
    const [pendingRequests, setPendingRequests] = useState<any[]>([]);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isAppointmentDialogOpen, setIsAppointmentDialogOpen] = useState(false);
    const [eventQrModal, setEventQrModal] = useState<{ id: string; name: string; qrCode: string | null } | null>(null);

    const generateEventQR = async (eventId: string, eventName: string) => {
        const code = `EVT-${eventId.slice(0, 8)}-${Date.now().toString(36)}`;
        const res = await setEntityQR("EVENT", eventId, code);
        if (res.success) {
            toast.success(`QR code generated for ${eventName}`);
            setEventQrModal({ id: eventId, name: eventName, qrCode: code });
            // Refresh data
            const data = await getCalendarEvents(currentDate);
            setEvents(data.events);
        } else {
            toast.error("Failed to generate QR code");
        }
    };

    // Fetch data when month changes
    useEffect(() => {
        async function fetchData() {
            const data = await getCalendarEvents(currentDate);
            setEvents(data.events);
            setAppointments(data.appointments);
            setPendingRequests(data.pendingRequests || []);
        }
        fetchData();
    }, [currentDate]);

    // Wait, getCalendarEvents fetches for the month of `currentDate`. Ideally we should re-fetch if we change month.

    const days = eachDayOfInterval({
        start: startOfMonth(currentDate),
        end: endOfMonth(currentDate),
    });

    const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
    const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));

    // Combine and Filter for display
    const allItems = [
        ...events.map(e => ({ ...e, category: 'EVENT', color: 'bg-primary' })),
        ...appointments.map(a => ({ ...a, date: a.startTime, category: 'APPOINTMENT', color: 'bg-purple-500' }))
    ];

    const selectedItems = allItems.filter(item => isSameDay(new Date(item.date), selectedDate));

    return (
        <div className="p-6 h-[calc(100vh-80px)] overflow-hidden flex flex-col animate-in fade-in duration-500">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-foreground ">Calendar & Schedule</h1>
                    <p className="text-slate-500">Manage appointments, services, and facility usage.</p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={() => setIsDialogOpen(true)}
                        className="px-4 py-2 bg-primary hover:bg-primary/90 text-primary-foreground pb-3 rounded-lg font-medium flex items-center gap-2 transition-all shadow-sm"
                    >
                        <Plus className="w-4 h-4" /> New Event
                    </button>
                    <button
                        onClick={() => setIsAppointmentDialogOpen(true)}
                        className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white pb-3 rounded-lg font-medium flex items-center gap-2 transition-all shadow-sm"
                    >
                        <Plus className="w-4 h-4" /> Appt
                    </button>
                    <button
                        onClick={() => {
                            const today = new Date();
                            setCurrentDate(today);
                            setSelectedDate(today);
                        }}
                        className="px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 text-slate-700 dark:text-slate-300 rounded-lg font-medium transition-all"
                    >
                        Today
                    </button>
                </div>
            </div>

            <PendingRequestsList requests={pendingRequests} />

            <div className="flex flex-col lg:flex-row gap-8 h-full overflow-hidden">
                {/* Calendar Grid */}
                <div className="flex-1 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 overflow-hidden flex flex-col">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
                            <CalendarIcon className="w-5 h-5 text-primary" />
                            {format(currentDate, "MMMM yyyy")}
                        </h2>
                        <div className="flex gap-1">
                            <button onClick={prevMonth} className="p-2 hover:bg-slate-100 rounded-full text-slate-500"><ChevronLeft className="w-5 h-5" /></button>
                            <button onClick={nextMonth} className="p-2 hover:bg-slate-100 rounded-full text-slate-500"><ChevronRight className="w-5 h-5" /></button>
                        </div>
                    </div>

                    <div className="grid grid-cols-7 gap-px bg-slate-100 rounded-lg overflow-hidden border border-slate-200 flex-1">
                        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(day => (
                            <div key={day} className="bg-slate-50/50 p-3 text-xs font-semibold text-center text-slate-500 uppercase tracking-wider">
                                {day}
                            </div>
                        ))}
                        {days.map((day, dayIdx) => {
                            const isSelected = isSameDay(day, selectedDate);
                            const isToday = isSameDay(day, new Date());
                            // Filter events for this specific day to show dots
                            const dayDots = allItems.filter(item => isSameDay(new Date(item.date), day));

                            return (
                                <button
                                    key={day.toString()}
                                    onClick={() => setSelectedDate(day)}
                                    className={`relative bg-white p-3 hover:bg-slate-50 transition-colors text-left flex flex-col gap-1
                                        ${!isSameMonth(day, currentDate) ? 'text-slate-300 bg-slate-50/30' : 'text-foreground'}
                                        ${isSelected ? 'ring-2 ring-inset ring-primary z-10' : ''}
                                    `}
                                >
                                    <span className={`text-sm font-medium w-7 h-7 flex items-center justify-center rounded-full
                                        ${isToday ? 'bg-primary text-primary-foreground shadow-md' : 'text-slate-700'}
                                    `}>
                                        {format(day, 'd')}
                                    </span>

                                    {/* Event Dots */}
                                    <div className="flex flex-col gap-1 mt-1">
                                        {dayDots.slice(0, 4).map((ev: any) => (
                                            <div key={ev.id} className={`h-1.5 w-full rounded-full ${ev.color} opacity-80`} title={ev.name || ev.title} />
                                        ))}
                                        {dayDots.length > 4 && (
                                            <div className="h-1.5 w-1.5 rounded-full bg-slate-400" />
                                        )}
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Side Panel: Agenda */}
                <div className="w-full lg:w-96 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
                    <div className="p-6 border-b border-slate-100 bg-slate-50/50">
                        <h3 className="text-lg font-bold text-foreground">
                            {isSameDay(selectedDate, new Date()) ? "Today's Schedule" : format(selectedDate, "EEEE, MMM do")}
                        </h3>
                        <p className="text-slate-500 text-sm mt-1">
                            {selectedItems.length} events scheduled
                        </p>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 space-y-3">
                        {selectedItems.length === 0 ? (
                            <div className="h-full flex flex-col items-center justify-center text-slate-400 p-8 text-center">
                                <CalendarIcon className="w-12 h-12 mb-3 opacity-20" />
                                <p>No events scheduled for this day.</p>
                                <div className="flex gap-2 justify-center mt-4">
                                    <button
                                        onClick={() => setIsDialogOpen(true)}
                                        className="text-primary text-sm font-medium hover:underline"
                                    >
                                        Add Event
                                    </button>
                                    <span className="text-slate-300">|</span>
                                    <button
                                        onClick={() => setIsAppointmentDialogOpen(true)}
                                        className="text-purple-600 text-sm font-medium hover:underline"
                                    >
                                        Add Appointment
                                    </button>
                                </div>
                            </div>
                        ) : (
                            selectedItems.map((item: any) => (
                                <div key={item.id} className="p-4 rounded-xl border border-slate-100 hover:border-indigo-100 hover:shadow-md transition-all bg-white group cursor-pointer">
                                    <div className="flex items-center justify-between mb-2">
                                        <span className={`text-xs font-bold px-2 py-1 rounded-md text-white ${item.color}`}>
                                            {item.type}
                                        </span>
                                        <div className="flex items-center gap-1">
                                            {item.category === 'EVENT' && (
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        if (item.qrCode) {
                                                            setEventQrModal({ id: item.id, name: item.name, qrCode: item.qrCode });
                                                        } else {
                                                            generateEventQR(item.id, item.name);
                                                        }
                                                    }}
                                                    className={`p-1.5 rounded-lg transition-all ${item.qrCode ? 'text-primary hover:bg-indigo-50' : 'text-slate-300 hover:text-slate-500 hover:bg-slate-50'}`}
                                                    title={item.qrCode ? 'View QR Code' : 'Generate QR Code'}
                                                >
                                                    <QrCode className="w-4 h-4" />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                    <h4 className="font-bold text-foreground">{item.name || item.title}</h4>
                                    <div className="flex items-center gap-4 mt-3 text-xs text-slate-500 font-medium">
                                        <div className="flex items-center gap-1.5">
                                            <Clock className="w-3.5 h-3.5" /> {format(new Date(item.date), "h:mm a")}
                                        </div>
                                        {item.location && (
                                            <div className="flex items-center gap-1.5">
                                                <MapPin className="w-3.5 h-3.5" /> {item.location}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>

            <CreateEventDialog
                isOpen={isDialogOpen}
                onClose={() => setIsDialogOpen(false)}
                defaultDate={selectedDate}
            />

            <CreateAppointmentDialog
                isOpen={isAppointmentDialogOpen}
                onClose={() => setIsAppointmentDialogOpen(false)}
                defaultDate={selectedDate}
            />

            {/* Event QR Modal */}
            {eventQrModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setEventQrModal(null)}>
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8 animate-in zoom-in-95 duration-200 space-y-6" onClick={e => e.stopPropagation()}>
                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="text-lg font-bold text-foreground">{eventQrModal.name}</h3>
                                <p className="text-xs text-slate-500">Event QR Code — Scan to check in</p>
                            </div>
                            <button onClick={() => setEventQrModal(null)} className="p-2 hover:bg-slate-100 rounded-lg">
                                <X className="w-5 h-5 text-slate-400" />
                            </button>
                        </div>

                        <div className="flex flex-col items-center gap-4">
                            <div className="bg-white p-4 rounded-2xl border-2 border-slate-100 shadow-sm">
                                {eventQrModal.qrCode && (
                                    <QRCodeSVG value={`${typeof window !== 'undefined' ? window.location.origin : ''}/scan?t=${eventQrModal.qrCode}`} size={200} level="H" fgColor="#1e1b4b" />
                                )}
                            </div>
                            <p className="text-xs font-mono text-slate-500 bg-slate-50 px-4 py-2 rounded-lg">{eventQrModal.qrCode}</p>
                        </div>

                        <div className="space-y-3">
                            <p className="text-xs text-slate-500 font-medium">Print and display this QR code at the event entrance. Attendees scan it with the Universal Kiosk to record their attendance instantly.</p>
                            <div className="flex gap-2">
                                <button
                                    onClick={() => {
                                        navigator.clipboard.writeText(eventQrModal.qrCode || "");
                                        toast.success("QR code copied!");
                                    }}
                                    className="flex-1 flex items-center justify-center gap-2 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-sm font-bold transition-colors"
                                >
                                    <Copy className="w-4 h-4" /> Copy Code
                                </button>
                                <button
                                    onClick={() => window.print()}
                                    className="flex-1 flex items-center justify-center gap-2 py-3 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl text-sm font-bold transition-colors"
                                >
                                    Print QR
                                </button>
                            </div>
                            <a
                                href={`https://wa.me/?text=${encodeURIComponent(`Check-in to ${eventQrModal.name}: Scan QR Code ${eventQrModal.qrCode}`)}`}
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
