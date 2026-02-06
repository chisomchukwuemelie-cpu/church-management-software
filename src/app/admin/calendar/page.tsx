"use client";

import { useState, useEffect } from "react";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths, parseISO } from "date-fns";
import { ChevronLeft, ChevronRight, Plus, Calendar as CalendarIcon, Clock, MapPin } from "lucide-react";
import { getCalendarEvents } from "@/app/actions/calendar";
import CreateEventDialog from "@/components/admin/calendar/CreateEventDialog";
import CreateAppointmentDialog from "@/components/admin/calendar/CreateAppointmentDialog";
import PendingRequestsList from "@/components/admin/calendar/PendingRequestsList";

export default function CalendarPage() {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [events, setEvents] = useState<any[]>([]);
    const [appointments, setAppointments] = useState<any[]>([]);
    const [pendingRequests, setPendingRequests] = useState<any[]>([]);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isAppointmentDialogOpen, setIsAppointmentDialogOpen] = useState(false);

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
        ...events.map(e => ({ ...e, category: 'EVENT', color: 'bg-indigo-600' })),
        ...appointments.map(a => ({ ...a, date: a.startTime, category: 'APPOINTMENT', color: 'bg-purple-500' }))
    ];

    const selectedItems = allItems.filter(item => isSameDay(new Date(item.date), selectedDate));

    return (
        <div className="p-6 h-[calc(100vh-80px)] overflow-hidden flex flex-col animate-in fade-in duration-500">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Calendar & Schedule</h1>
                    <p className="text-slate-500">Manage appointments, services, and facility usage.</p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={() => setIsDialogOpen(true)}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white pb-3 rounded-lg font-medium flex items-center gap-2 transition-all shadow-sm"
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
                        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                            <CalendarIcon className="w-5 h-5 text-indigo-500" />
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
                                        ${!isSameMonth(day, currentDate) ? 'text-slate-300 bg-slate-50/30' : 'text-slate-900'}
                                        ${isSelected ? 'ring-2 ring-inset ring-indigo-500 z-10' : ''}
                                    `}
                                >
                                    <span className={`text-sm font-medium w-7 h-7 flex items-center justify-center rounded-full
                                        ${isToday ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-700'}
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
                        <h3 className="text-lg font-bold text-slate-800">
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
                                        className="text-indigo-600 text-sm font-medium hover:underline"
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
                                        <button className="text-slate-300 hover:text-slate-600 opacity-0 group-hover:opacity-100 transition-opacity">•••</button>
                                    </div>
                                    <h4 className="font-bold text-slate-800">{item.name || item.title}</h4>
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
        </div>
    );
}
