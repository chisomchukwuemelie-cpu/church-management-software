
import { getRoles } from "@/app/actions/roles";
import { RoleList } from "@/components/admin/RoleList";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import Link from "next/link";

export default async function RolesPage() {
    const roles = await getRoles();

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-foreground">Roles & Permissions</h1>
                    <p className="text-slate-500 mt-1">
                        Manage user roles and their access levels across the application.
                    </p>
                </div>
                <Link href="/admin/settings/roles/new">
                    <Button className="gap-2 bg-primary hover:bg-primary/90 shadow-sm shadow-indigo-500/20 text-primary-foreground">
                        <Plus className="w-4 h-4" />
                        Create New Role
                    </Button>
                </Link>
            </div>

            <RoleList roles={roles} />
        </div>
    );
}
