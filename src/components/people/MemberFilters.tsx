
"use client";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Filter, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface MemberFiltersProps {
    filters: {
        status: string[];
        gender: string[];
        category: string[];
    };
    onFilterChange: (key: "status" | "gender" | "category", value: string[]) => void;
}

export function MemberFilters({ filters, onFilterChange }: MemberFiltersProps) {
    const statusOptions = ["MEMBER", "VISITOR", "REGULAR", "ARCHIVED"];
    const genderOptions = ["MALE", "FEMALE"];
    const categoryOptions = [
        { id: "PASTORS", label: "Pastors / Ministers" },
        { id: "LEADERS", label: "Church Leaders" },
        { id: "WORKERS", label: "Ministry Workers" }
    ];

    const activeFilterCount = filters.status.length + filters.gender.length + filters.category.length;

    const toggleFilter = (key: "status" | "gender" | "category", option: string) => {
        const current = filters[key];
        const updated = current.includes(option)
            ? current.filter((i) => i !== option)
            : [...current, option];
        onFilterChange(key, updated);
    };

    return (
        <Popover>
            <PopoverTrigger asChild>
                <Button variant="outline" className="relative gap-2 border-slate-200 text-slate-600 hover:bg-slate-50">
                    <Filter className="w-4 h-4" />
                    Filters
                    {activeFilterCount > 0 && (
                        <Badge variant="secondary" className="ml-1 h-5 px-1.5 text-[10px] bg-indigo-100 text-indigo-700 hover:bg-indigo-100">
                            {activeFilterCount}
                        </Badge>
                    )}
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80 p-0" align="end">
                <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                    <h4 className="font-semibold text-sm">Filter People</h4>
                    {activeFilterCount > 0 && (
                        <Button
                            variant="ghost"
                            size="sm"
                            className="h-auto p-0 text-xs text-indigo-600 hover:text-indigo-700 hover:bg-transparent"
                            onClick={() => {
                                onFilterChange("status", []);
                                onFilterChange("gender", []);
                                onFilterChange("category", []);
                            }}
                        >
                            Reset
                        </Button>
                    )}
                </div>
                <div className="p-4 space-y-6 max-h-[70vh] overflow-y-auto">
                    {/* Category Filter [NEW] */}
                    <div className="space-y-3">
                        <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Church Roles</label>
                        <div className="space-y-2">
                            {categoryOptions.map((cat) => (
                                <div key={cat.id} className="flex items-center space-x-2">
                                    <Checkbox
                                        id={`cat-${cat.id}`}
                                        checked={filters.category.includes(cat.id)}
                                        onCheckedChange={() => toggleFilter("category", cat.id)}
                                    />
                                    <label
                                        htmlFor={`cat-${cat.id}`}
                                        className="text-sm font-medium leading-none cursor-pointer"
                                    >
                                        {cat.label}
                                    </label>
                                </div>
                            ))}
                        </div>
                    </div>
                    {/* Status Filter */}
                    <div className="space-y-3">
                        <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</label>
                        <div className="space-y-2">
                            {statusOptions.map((status) => (
                                <div key={status} className="flex items-center space-x-2">
                                    <Checkbox
                                        id={`status-${status}`}
                                        checked={filters.status.includes(status)}
                                        onCheckedChange={() => toggleFilter("status", status)}
                                    />
                                    <label
                                        htmlFor={`status-${status}`}
                                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 capitalize"
                                    >
                                        {status.toLowerCase()}
                                    </label>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Gender Filter */}
                    <div className="space-y-3">
                        <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Gender</label>
                        <div className="space-y-2">
                            {genderOptions.map((gender) => (
                                <div key={gender} className="flex items-center space-x-2">
                                    <Checkbox
                                        id={`gender-${gender}`}
                                        checked={filters.gender.includes(gender)}
                                        onCheckedChange={() => toggleFilter("gender", gender)}
                                    />
                                    <label
                                        htmlFor={`gender-${gender}`}
                                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 capitalize"
                                    >
                                        {gender.toLowerCase()}
                                    </label>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </PopoverContent>
        </Popover>
    );
}
