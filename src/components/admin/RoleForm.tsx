
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createRole, updateRole, PermissionGroup, RoleWithCount } from "@/app/actions/roles";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { Save, Loader2, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface RoleFormProps {
    initialData?: {
        id: string;
        name: string;
        description: string | null;
        permissions: { permission: { action: string } }[];
    };
    availablePermissions: PermissionGroup[];
}

export function RoleForm({ initialData, availablePermissions }: RoleFormProps) {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: initialData?.name || "",
        description: initialData?.description || "",
        permissions: new Set<string>(initialData?.permissions.map(p => p.permission.action) || [])
    });

    const handlePermissionToggle = (action: string) => {
        setFormData(prev => {
            const next = new Set(prev.permissions);
            if (next.has(action)) {
                next.delete(action);
            } else {
                next.add(action);
            }
            return { ...prev, permissions: next };
        });
    };

    const handleGroupToggle = (actions: string[]) => {
        setFormData(prev => {
            const next = new Set(prev.permissions);
            const allSelected = actions.every(a => next.has(a));

            if (allSelected) {
                // Deselect all
                actions.forEach(a => next.delete(a));
            } else {
                // Select all
                actions.forEach(a => next.add(a));
            }
            return { ...prev, permissions: next };
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.name.trim()) return;

        setIsLoading(true);
        try {
            const payload = {
                name: formData.name,
                description: formData.description,
                permissions: Array.from(formData.permissions)
            };

            let res;
            if (initialData) {
                res = await updateRole(initialData.id, payload);
            } else {
                res = await createRole(payload);
            }

            if (res.success) {
                toast.success(`Role ${initialData ? "updated" : "created"} successfully`);
                router.push("/admin/settings/roles");
                router.refresh();
            } else {
                toast.error(res.error || "Operation failed");
            }
        } catch (error) {
            console.error(error);
            toast.error("An unexpected error occurred");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-8 max-w-4xl">
            {/* Header / Actions */}
            <div className="flex items-center justify-between">
                <div>
                    <Link href="/admin/settings/roles" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-primary/80 mb-2 transition-colors">
                        <ArrowLeft className="w-4 h-4" />
                        Back to Roles
                    </Link>
                    <h1 className="text-2xl font-bold text-foreground">
                        {initialData ? "Edit Role" : "Create New Role"}
                    </h1>
                </div>
                <Button type="submit" disabled={isLoading} className="gap-2 bg-primary hover:bg-primary/90 text-primary-foreground">
                    {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    Save Role
                </Button>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-6">
                <div className="space-y-4">
                    <div className="grid gap-2">
                        <Label htmlFor="name">Role Name <span className="text-red-500">*</span></Label>
                        <Input
                            id="name"
                            value={formData.name}
                            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                            placeholder="e.g. Finance Manager"
                            required
                        />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="description">Description</Label>
                        <Textarea
                            id="description"
                            value={formData.description}
                            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                            placeholder="Describe what this role can do..."
                            className="bg-slate-50/50"
                        />
                    </div>
                </div>
            </div>

            <div className="space-y-4">
                <h3 className="text-lg font-semibold text-foreground">Permissions</h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {availablePermissions.map((group) => {
                        const groupActions = group.permissions;
                        const selectedCount = groupActions.filter(a => formData.permissions.has(a)).length;
                        const isAllSelected = selectedCount === groupActions.length;
                        const isIndeterminate = selectedCount > 0 && selectedCount < groupActions.length;

                        return (
                            <div key={group.category} className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                                <div className="bg-slate-50 px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                                    <h4 className="font-semibold text-slate-700">{group.category}</h4>
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs text-slate-500">{selectedCount}/{groupActions.length}</span>
                                        <Switch
                                            checked={isAllSelected}
                                            onCheckedChange={() => handleGroupToggle(groupActions)}
                                            className={cn(isIndeterminate && "bg-primary")}
                                        />
                                    </div>
                                </div>
                                <div className="p-4 space-y-3">
                                    {groupActions.map((action) => (
                                        <div key={action} className="flex items-center justify-between group">
                                            <div className="flex flex-col">
                                                <Label htmlFor={action} className="font-medium text-slate-700 cursor-pointer">{action}</Label>
                                                <span className="text-xs text-slate-400 font-mono">{action}</span>
                                            </div>
                                            <Switch
                                                id={action}
                                                checked={formData.permissions.has(action)}
                                                onCheckedChange={() => handlePermissionToggle(action)}
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </form>
    );
}
