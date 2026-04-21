
"use client";

import { useUserPermissions } from "@/components/LayoutWrapper";
import { ReactNode } from "react";

interface ProtectProps {
    permission: string;
    children: ReactNode;
    fallback?: ReactNode;
}

export function Protect({ permission, children, fallback = null }: ProtectProps) {
    const { permissions } = useUserPermissions();

    if (permissions.includes("*")) {
        return <>{children}</>;
    }

    if (permissions.includes(permission)) {
        return <>{children}</>;
    }

    return <>{fallback}</>;
}
