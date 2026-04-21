
import { getRole, getAllPermissions } from "@/app/actions/roles";
import { RoleForm } from "@/components/admin/RoleForm";
import { notFound } from "next/navigation";

interface PageProps {
    params: Promise<{ id: string }>;
}

export default async function EditRolePage({ params }: PageProps) {
    const { id } = await params;

    const [role, permissions] = await Promise.all([
        getRole(id),
        getAllPermissions()
    ]);

    if (!role) {
        notFound();
    }

    return <RoleForm initialData={role} availablePermissions={permissions} />;
}
