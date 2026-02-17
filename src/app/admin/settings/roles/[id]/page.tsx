
import { getRole, getAllPermissions } from "@/app/actions/roles";
import { RoleForm } from "@/components/admin/RoleForm";
import { notFound } from "next/navigation";

interface PageProps {
    params: { id: string };
}

export default async function EditRolePage({ params }: PageProps) {
    // Await params if using Next.js 15+ async params, 
    // but assuming structure based on previous files.
    // If params is a promise in newer Next.js versions, we await it.
    // Safest to just treat as potential promise if needed, but standard is props.params.

    // In strict Next 15, params is a Promise. Let's try to handle both or assume standard for now.
    // Actually, looking at previous files, params was treated as object.

    const { id } = params;

    const [role, permissions] = await Promise.all([
        getRole(id),
        getAllPermissions()
    ]);

    if (!role) {
        notFound();
    }

    return <RoleForm initialData={role} availablePermissions={permissions} />;
}
