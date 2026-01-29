"use client";

import { useState, useEffect } from "react";
import {
    Search,
    Filter,
    MoreHorizontal,
    UserPlus,
    FileDown,
    Users,
    ChevronDown,
    MapPin,
    Calendar,
    Phone,
    Mail
} from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { getPeople } from "@/app/actions/people";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
// import { formatDate } from "@/lib/utils"; 

export default function PeopleDirectoryPage() {
    const [people, setPeople] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);

    const loadPeople = async () => {
        setLoading(true);
        const res = await getPeople({ page, search });
        setPeople(res.members);
        setTotal(res.total);
        setLoading(false);
    };

    useEffect(() => {
        // Debounce search could go here
        const timer = setTimeout(() => {
            loadPeople();
        }, 300);
        return () => clearTimeout(timer);
    }, [search, page]);

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">People Directory</h1>
                    <p className="text-slate-500">Manage members, visitors, and households.</p>
                </div>
                <div className="flex items-center gap-2">
                    <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors">
                        <FileDown className="w-4 h-4" />
                        Export
                    </button>
                    <Link
                        href="/admin/people/new"
                        className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-500/20"
                    >
                        <UserPlus className="w-4 h-4" />
                        Add Person
                    </Link>
                </div>
            </div>

            {/* Metrics (Optional placeholder) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <MetricCard icon={Users} label="Total People" value={total.toString()} />
                <MetricCard icon={UserPlus} label="New This Month" value="12" color="text-emerald-600" bg="bg-emerald-50" />
                <MetricCard icon={Phone} label="Contactable" value="85%" color="text-blue-600" bg="bg-blue-50" />
            </div>

            {/* Filters & Search */}
            <div className="flex flex-col md:flex-row gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search by name, email, or phone..."
                        className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
                <button className="flex items-center gap-2 px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium hover:bg-slate-50 text-slate-600">
                    <Filter className="w-4 h-4" />
                    Filters
                    <ChevronDown className="w-3 h-3 ml-1 opacity-50" />
                </button>
            </div>

            {/* Premium Data Table */}
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50/50 border-b border-slate-200 text-slate-500">
                        <tr>
                            <th className="px-6 py-4 font-medium">Name & Identity</th>
                            <th className="px-6 py-4 font-medium">Contact</th>
                            <th className="px-6 py-4 font-medium">Status</th>
                            <th className="px-6 py-4 font-medium">Household</th>
                            <th className="px-6 py-4 font-medium text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {loading ? (
                            // Skeleton loading state
                            [...Array(5)].map((_, i) => (
                                <tr key={i} className="animate-pulse">
                                    <td className="px-6 py-4"><div className="h-10 w-40 bg-slate-100 rounded-lg"></div></td>
                                    <td className="px-6 py-4"><div className="h-4 w-32 bg-slate-100 rounded"></div></td>
                                    <td className="px-6 py-4"><div className="h-6 w-20 bg-slate-100 rounded-full"></div></td>
                                    <td className="px-6 py-4"><div className="h-4 w-24 bg-slate-100 rounded"></div></td>
                                    <td className="px-6 py-4"></td>
                                </tr>
                            ))
                        ) : people.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                                    <div className="flex flex-col items-center gap-2">
                                        <Users className="w-8 h-8 opacity-20" />
                                        <p>No people found matching your criteria.</p>
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            people.map((person) => (
                                <tr key={person.id} className="group hover:bg-slate-50/50 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <Avatar className="h-10 w-10 border border-slate-100">
                                                <AvatarImage src={person.avatar} />
                                                <AvatarFallback className="bg-indigo-50 text-indigo-600 font-bold">
                                                    {person.firstName[0]}{person.lastName[0]}
                                                </AvatarFallback>
                                            </Avatar>
                                            <div>
                                                <Link href={`/admin/people/${person.id}`} className="font-semibold text-slate-900 hover:text-indigo-600 transition-colors">
                                                    {person.title} {person.firstName} {person.lastName}
                                                </Link>
                                                <div className="flex items-center gap-2 text-xs text-slate-500">
                                                    {person.occupation || "No occupation"}
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 space-y-1">
                                        <div className="flex items-center gap-2 text-slate-600">
                                            <Mail className="w-3 h-3 text-slate-400" />
                                            {person.email || <span className="text-slate-400 italic">No email</span>}
                                        </div>
                                        <div className="flex items-center gap-2 text-slate-600">
                                            <Phone className="w-3 h-3 text-slate-400" />
                                            {person.phone || <span className="text-slate-400 italic">No phone</span>}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <Badge status={person.status} />
                                    </td>
                                    <td className="px-6 py-4">
                                        {person.household ? (
                                            <div className="flex items-center gap-2">
                                                <span className="text-slate-700 font-medium">{person.household.name}</span>
                                                {person.isHouseholdHead && <span className="text-[10px] bg-slate-100 px-1.5 py-0.5 rounded text-slate-500 font-bold uppercase">Head</span>}
                                            </div>
                                        ) : (
                                            <span className="text-slate-400 text-xs italic">No household</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <button className="p-2 hover:bg-slate-200 rounded-lg text-slate-400 hover:text-slate-600 transition-colors">
                                            <MoreHorizontal className="w-4 h-4" />
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination (Simple) */}
            <div className="flex items-center justify-between text-sm text-slate-500">
                <p>Showing {people.length} results</p>
                <div className="flex gap-2">
                    <button
                        disabled={page === 1}
                        onClick={() => setPage(p => p - 1)}
                        className="px-3 py-1 border border-slate-200 rounded hover:bg-slate-50 disabled:opacity-50"
                    >
                        Previous
                    </button>
                    <button
                        onClick={() => setPage(p => p + 1)}
                        className="px-3 py-1 border border-slate-200 rounded hover:bg-slate-50"
                    >
                        Next
                    </button>
                </div>
            </div>
        </div>
    );
}

function MetricCard({ icon: Icon, label, value, color = "text-slate-600", bg = "bg-slate-50" }: any) {
    return (
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className={`p-3 rounded-lg ${bg} ${color}`}>
                <Icon className="w-5 h-5" />
            </div>
            <div>
                <p className="text-sm font-medium text-slate-500">{label}</p>
                <p className="text-2xl font-bold text-slate-900">{value}</p>
            </div>
        </div>
    )
}

function Badge({ status }: { status: string }) {
    const styles: Record<string, string> = {
        MEMBER: "bg-emerald-50 text-emerald-700 border-emerald-200",
        VISITOR: "bg-blue-50 text-blue-700 border-blue-200",
        ARCHIVED: "bg-slate-50 text-slate-600 border-slate-200",
        REGULAR: "bg-purple-50 text-purple-700 border-purple-200"
    };

    return (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${styles[status] || styles.VISITOR}`}>
            {status}
        </span>
    );
}
