
import { getAllPermissions } from "@/app/actions/roles";
import { RoleForm } from "@/components/admin/RoleForm";

export default async function NewRolePage() {
    const permissions = await getAllPermissions();

    return <RoleForm availablePermissions={permissions} />;
}
