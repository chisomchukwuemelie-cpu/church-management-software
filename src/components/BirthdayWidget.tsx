
"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Gift } from 'lucide-react';

interface BirthdayMember {
    id: string;
    firstName: string;
    lastName: string;
    day: number;
}

export function BirthdayWidget() {
    const [birthdays, setBirthdays] = useState<BirthdayMember[]>([]);

    useEffect(() => {
        fetch('/api/birthdays')
            .then(res => res.json())
            .then(data => {
                if (Array.isArray(data)) {
                    setBirthdays(data);
                } else {
                    console.error("Birthdays API error or invalid data:", data);
                    setBirthdays([]);
                }
            })
            .catch(err => {
                console.error(err);
                setBirthdays([]);
            });
    }, []);

    const today = new Date().getDate();

    if (birthdays.length === 0) return null;

    const currentMonthName = new Date().toLocaleString('default', { month: 'short' });

    return (
        <div className="bg-gradient-to-br from-pink-500 to-rose-600 text-white p-6 rounded-xl shadow-lg border border-pink-400/20 relative overflow-hidden">
            {/* Background Decor */}
            <div className="absolute top-0 right-0 p-4 opacity-10 transform translate-x-1/2 -translate-y-1/2">
                <Gift size={120} />
            </div>

            <div className="flex items-center gap-2 mb-4 relative z-10">
                <Gift className="h-5 w-5 text-pink-100" />
                <h3 className="font-semibold text-lg">Birthdays ({currentMonthName})</h3>
            </div>

            <div className="space-y-3 relative z-10">
                {birthdays.slice(0, 4).map((member) => (
                    <div key={member.id} className="flex items-center gap-3 bg-white/10 p-2 rounded-lg backdrop-blur-sm border border-white/10">
                        <div className="h-8 w-8 rounded-full bg-white/20 flex items-center justify-center text-xs font-bold">
                            {member.firstName[0]}{member.lastName[0]}
                        </div>
                        <div className="flex-1">
                            <p className="text-sm font-medium">{member.firstName} {member.lastName}</p>
                            <p className="text-xs text-pink-100">
                                {member.day === today ? "Happy Birthday! 🎂" : `${currentMonthName} ${member.day}`}
                            </p>
                        </div>
                        {member.day === today && (
                            <span className="px-2 py-1 bg-white text-pink-600 text-[10px] font-bold rounded-full uppercase">
                                Today
                            </span>
                        )}
                    </div>
                ))}
                {birthdays.length > 4 && (
                    <Link href="/admin/people" className="block text-xs text-center text-pink-100 pt-2 hover:text-white hover:underline transition-colors">
                        + {birthdays.length - 4} more (View All)
                    </Link>
                )}
            </div>
        </div>
    );
}
