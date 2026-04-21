
import { getUsers, createUser } from "@/app/actions/users";
import { getRoles } from "@/app/actions/roles";
import { UserList } from "@/components/admin/UserList";
import { Button } from "@/components/ui/button";
import { Plus, Loader2 } from "lucide-react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { revalidatePath } from "next/cache"; // Not used in client component logic directly here, but good practice import for server actions context check
// We need a client component for the Add User Form to handle state
import { AddUserForm } from "@/components/admin/AddUserForm";
import { Protect } from "@/components/admin/Protect";

export default async function UsersPage() {
    // We fetch roles to populate the dropdown
    // const { getRoles } = await import("@/app/actions/roles"); // Removed dynamic import in favor of static

    const [users, roles] = await Promise.all([
        getUsers(),
        getRoles()
    ]);

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-foreground">User Management</h1>
                    <p className="text-slate-500 mt-1">
                        Manage staff access and their assigned roles.
                    </p>
                </div>

                <Protect permission="settings.manage">
                    <Dialog>
                        <DialogTrigger asChild>
                            <Button className="gap-2 bg-primary hover:bg-primary/90 shadow-sm shadow-indigo-500/20 text-primary-foreground">
                                <Plus className="w-4 h-4" />
                                Add New User
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Add New User</DialogTitle>
                                <DialogDescription>
                                    Create a new user account. They will use the email and password to log in.
                                </DialogDescription>
                            </DialogHeader>
                            <AddUserForm roles={roles} />
                        </DialogContent>
                    </Dialog>
                </Protect>
            </div>

            <UserList users={users} />
        </div>
    );
}
