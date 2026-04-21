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
    Mail,
    Phone
} from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { getPeople, getMemberMetrics } from "@/app/actions/people";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { BulkImportModal } from "@/components/people/BulkImportModal";
import { MemberStats } from "@/components/people/MemberStats";
import { MemberFilters } from "@/components/people/MemberFilters";
import { Protect } from "@/components/admin/Protect";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { deletePerson } from "@/app/actions/people";
import { toast } from "sonner";
import { PremiumEmptyState } from "@/components/ui/PremiumEmptyState";
// import { formatDate } from "@/lib/utils"; 


export default function PeopleDirectoryPage() {
    const [people, setPeople] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);

    // New State
    const [metrics, setMetrics] = useState<any>(null);
    const [filters, setFilters] = useState<{ status: string[], gender: string[], category: string[] }>({
        status: [],
        gender: [],
        category: []
    });

    const loadData = async () => {
        setLoading(true);
        try {
            const res = await getPeople({
                page,
                search,
                limit: 50,
                filters
            });

            // getPeople returns ActionResult<{ members, total }>
            if (res.success && res.data) {
                setPeople(res.data.members);
                setTotal(res.data.total);
            } else {
                toast.error(res.error || "Failed to load people");
            }

            // getMemberMetrics returns raw data (not wrapped)
            const stats = await getMemberMetrics();
            if (stats) {
                setMetrics(stats);
            }
        } catch (error) {
            console.error("Error loading people data:", error);
            toast.error("An unexpected error occurred");
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure you want to delete this person?")) return;

        const res = await deletePerson(id);
        if (res.success) {
            toast.success("Person deleted");
            loadData();
        } else {
            toast.error(res.error || "Failed to delete");
        }
    };

    const handleExport = () => {
        // Convert current data (or fetch all) to CSV
        // For simplicity, we'll export the current view or fetching all could be a separate server action
        // Let's just export visible for now, or fetch all in background.
        // Better: Fetch all with current filters for export.

        // Quick implementation:
        const headers = ["First Name", "Last Name", "Email", "Phone", "Status", "Gender", "Household"];
        const rows = people.map(p => [
            p.firstName,
            p.lastName,
            p.email || "",
            p.phone || "",
            p.status,
            p.gender || "",
            p.household?.name || ""
        ]);

        const csvContent = [
            headers.join(","),
            ...rows.map(row => row.map(cell => `"${cell}"`).join(",")) // Quote cells to handle commas
        ].join("\n");

        const blob = new Blob([csvContent], { type: "text/csv" });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `people-export-${format(new Date(), "yyyy-MM-dd")}.csv`;
        a.click();
    };

    useEffect(() => {
        const timer = setTimeout(() => {
            loadData();
        }, 300);
        return () => clearTimeout(timer);
    }, [search, page, filters]); // Reload when filters change

    const handleFilterChange = (key: "status" | "gender" | "category", value: string[]) => {
        setFilters(prev => ({ ...prev, [key]: value }));
        setPage(1); // Reset to page 1 on filter change
    };

    return (
        <div className="px-4 md:px-6 max-w-7xl mx-auto space-y-6 py-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">People Directory</h1>
                    <p className="text-slate-500">Manage members, visitors, and households.</p>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={handleExport}
                        className="flex items-center gap-2 px-4 py-2 bg-card border border-border rounded-lg text-sm font-medium text-foreground hover:bg-muted transition-colors"
                    >
                        <FileDown className="w-4 h-4" />
                        Export
                    </button>
                    <BulkImportModal />
                    <Link
                        href="/admin/people/new"
                        className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors shadow-lg shadow-indigo-500/20"
                    >
                        <UserPlus className="w-4 h-4" />
                        Add Person
                    </Link>
                </div>
            </div>

            {/* Metrics */}
            <MemberStats metrics={metrics} loading={loading && !metrics} />

            {/* Filters & Search */}
            <div className="flex flex-col md:flex-row gap-4 bg-card p-4 rounded-xl border border-border shadow-sm">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search by name, email, or phone..."
                        className="w-full pl-10 pr-4 py-2 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                <MemberFilters filters={filters} onFilterChange={handleFilterChange} />
            </div>

            {/* Premium Data Table */}
            <div className="bg-card border border-border rounded-xl shadow-sm overflow-x-auto">
                <table className="w-full text-left text-sm min-w-[700px]">
                    <thead className="bg-muted/50 border-b border-border text-muted-foreground">
                        <tr>
                            <th className="px-6 py-4 font-medium">#</th>
                            <th className="px-6 py-4 font-medium">Name & Identity</th>
                            <th className="px-6 py-4 font-medium">Contact</th>
                            <th className="px-6 py-4 font-medium">Status</th>
                            <th className="px-6 py-4 font-medium">Household</th>
                            <th className="px-6 py-4 font-medium text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                        {loading ? (
                            // Skeleton loading state
                            [...Array(5)].map((_, i) => (
                                <tr key={i} className="animate-pulse">
                                    <td className="px-6 py-4"><div className="h-10 w-40 bg-slate-100 dark:bg-white/5 rounded-lg"></div></td>
                                    <td className="px-6 py-4"><div className="h-4 w-32 bg-slate-100 dark:bg-white/5 rounded"></div></td>
                                    <td className="px-6 py-4"><div className="h-6 w-20 bg-slate-100 dark:bg-white/5 rounded-full"></div></td>
                                    <td className="px-6 py-4"><div className="h-4 w-24 bg-slate-100 dark:bg-white/5 rounded"></div></td>
                                    <td className="px-6 py-4"></td>
                                </tr>
                            ))
                        ) : people.length === 0 ? (
                            <tr>
                                <td colSpan={6} className="px-6 py-12">
                                    <PremiumEmptyState 
                                        title="Directory is Empty"
                                        description="You haven't added any people matching this criteria. Get started by adding a new person or importing a list."
                                        icon={<Users className="w-10 h-10" />}
                                        actionLabel="Add New Person"
                                        onAction={() => window.location.href = "/admin/people/new"}
                                    />
                                </td>
                            </tr>
                        ) : (
                            people.map((person, index) => (
                                <tr key={person.id} className="group hover:bg-slate-50/50 transition-colors">
                                    <td className="px-6 py-4 text-slate-500 font-mono text-xs">
                                        {person.memberCode || (page - 1) * 50 + index + 1}
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <Avatar className="h-10 w-10 border border-slate-100">
                                                <AvatarImage src={person.avatar} />
                                                <AvatarFallback className="bg-indigo-50 text-primary font-bold">
                                                    {person.firstName[0]}{person.lastName[0]}
                                                </AvatarFallback>
                                            </Avatar>
                                            <div>
                                                <Link href={`/admin/people/${person.id}`} className="font-semibold text-foreground hover:text-primary/80 transition-colors">
                                                    {person.title} {person.firstName} {person.lastName}
                                                </Link>
                                                <div className="flex items-center gap-2 text-xs text-slate-500">
                                                    {person.occupation || "No occupation"}
                                                    {person.gender && (
                                                        <span className="bg-slate-100 px-1 rounded text-[10px] text-slate-500">{person.gender[0]}</span>
                                                    )}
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
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <button className="p-2 hover:bg-slate-200 rounded-lg text-slate-400 hover:text-slate-600 transition-colors">
                                                    <MoreHorizontal className="w-4 h-4" />
                                                </button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                                <DropdownMenuItem asChild>
                                                    <Link href={`/admin/people/${person.id}`}>View Profile</Link>
                                                </DropdownMenuItem>
                                                <DropdownMenuItem asChild>
                                                    <Link href={`/admin/people/${person.id}/edit`}>Edit Profile</Link>
                                                </DropdownMenuItem>
                                                <DropdownMenuSeparator />
                                                <Protect permission="member.delete">
                                                    <DropdownMenuItem
                                                        className="text-red-600 focus:text-red-600 focus:bg-red-50"
                                                        onClick={() => handleDelete(person.id)}
                                                    >
                                                        Delete
                                                    </DropdownMenuItem>
                                                </Protect>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination (Simple) */}
            <div className="flex items-center justify-between text-sm text-slate-500">
                <p className="dark:text-slate-400">Showing {people.length} results</p>
                <div className="flex gap-2">
                    <button
                        disabled={page === 1}
                        onClick={() => setPage(p => p - 1)}
                        className="px-3 py-1 border border-slate-200 dark:border-white/10 rounded hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors"
                    >
                        Previous
                    </button>
                    <button
                        onClick={() => setPage(p => p + 1)}
                        className="px-3 py-1 border border-slate-200 dark:border-white/10 rounded hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                    >
                        Next
                    </button>
                </div>
            </div>
        </div>
    );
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
