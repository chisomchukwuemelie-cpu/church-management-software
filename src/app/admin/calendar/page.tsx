"use client";

import { useState } from "react";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths } from "date-fns";
import { ChevronLeft, ChevronRight, Plus, Calendar as CalendarIcon, Clock, MapPin } from "lucide-react";

export default function CalendarPage() {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(new Date());

    const days = eachDayOfInterval({
        start: startOfMonth(currentDate),
        end: endOfMonth(currentDate),
    });

    const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
    const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));

    // Mock Events for Demo (Since valid DB connection for Appointments is pending)
    const events = [
        { id: 1, title: "Staff Meeting", date: new Date(), time: "09:00 AM", type: "MEETING", color: "bg-blue-500" },
        { id: 2, title: "Counseling: Sarah J.", date: new Date(), time: "02:00 PM", type: "COUNSELING", color: "bg-purple-500" },
        { id: 3, title: "Sunday Service", date: new Date(new Date().setDate(new Date().getDate() + 2)), time: "10:00 AM", type: "SERVICE", color: "bg-indigo-600" },
    ];

    const selectedEvents = events.filter(e => isSameDay(e.date, selectedDate));

    return (
        <div className="p-6 h-[calc(100vh-80px)] overflow-hidden flex flex-col animate-in fade-in duration-500">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900">Calendar & Schedule</h1>
                    <p className="text-slate-500">Manage appointments, services, and facility usage.</p>
                </div>
                <div className="flex gap-2">
                    <button className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white pb-3 rounded-lg font-medium flex items-center gap-2 transition-all shadow-sm">
                        <Plus className="w-4 h-4" /> New Event
                    </button>
                    <button className="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg font-medium transition-all">
                        Today
                    </button>
                </div>
            </div>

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
                            const dayEvents = events.filter(e => isSameDay(e.date, day));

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
                                        {dayEvents.map(ev => (
                                            <div key={ev.id} className={`h-1.5 w-full rounded-full ${ev.color} opacity-80`} />
                                        ))}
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
                            {selectedEvents.length} events scheduled
                        </p>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 space-y-3">
                        {selectedEvents.length === 0 ? (
                            <div className="h-full flex flex-col items-center justify-center text-slate-400 p-8 text-center">
                                <CalendarIcon className="w-12 h-12 mb-3 opacity-20" />
                                <p>No events scheduled for this day.</p>
                                <button className="mt-4 text-indigo-600 text-sm font-medium hover:underline">Add Event</button>
                            </div>
                        ) : (
                            selectedEvents.map(event => (
                                <div key={event.id} className="p-4 rounded-xl border border-slate-100 hover:border-indigo-100 hover:shadow-md transition-all bg-white group cursor-pointer">
                                    <div className="flex items-center justify-between mb-2">
                                        <span className={`text-xs font-bold px-2 py-1 rounded-md text-white ${event.color}`}>
                                            {event.type}
                                        </span>
                                        <button className="text-slate-300 hover:text-slate-600 opacity-0 group-hover:opacity-100 transition-opacity">•••</button>
                                    </div>
                                    <h4 className="font-bold text-slate-800">{event.title}</h4>
                                    <div className="flex items-center gap-4 mt-3 text-xs text-slate-500 font-medium">
                                        <div className="flex items-center gap-1.5">
                                            <Clock className="w-3.5 h-3.5" /> {event.time}
                                        </div>
                                        {/* Placeholder for location if added later */}
                                        <div className="flex items-center gap-1.5">
                                            <MapPin className="w-3.5 h-3.5" /> Church Hall
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
