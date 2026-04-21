
import { AuditLogViewer } from "@/components/admin/AuditLogViewer";
import { ShieldCheck } from "lucide-react";

export default function SecuritySettingsPage() {
    return (
        <div className="space-y-6">
            <div className="flex items-start justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
                        <ShieldCheck className="h-6 w-6 text-primary" />
                        Security & Audit API
                    </h1>
                    <p className="text-slate-500 mt-1">
                        Monitor system activity and manage access controls.
                    </p>
                </div>
            </div>

            <div className="space-y-6">
                <section>
                    <h2 className="text-lg font-semibold text-foreground mb-4">Audit Logs</h2>
                    <AuditLogViewer />
                </section>
            </div>
        </div>
    );
}
