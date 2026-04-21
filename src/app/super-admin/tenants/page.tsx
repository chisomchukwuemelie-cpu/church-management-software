
import { getAllTenants } from "@/app/actions/super-admin";
import {
    Church,
    MoreHorizontal,
    ExternalLink,
    Mail,
    Calendar,
    Users
} from "lucide-react";

export default async function TenantsListPage() {
    const tenants = await getAllTenants();

    return (
        <div className="p-8 max-w-7xl mx-auto">
            <div className="mb-8 flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Church Directory</h1>
                    <p className="text-white/50">Manage data and accessibility for all registered churches.</p>
                </div>
                <button className="bg-white text-black font-bold px-6 py-2 rounded-lg hover:bg-white/90">
                    Manual Registration
                </button>
            </div>

            <div className="bg-[#111] border border-white/10 rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-white/5 text-white/50 text-xs uppercase tracking-wider">
                            <tr>
                                <th className="px-8 py-4 font-medium">Church</th>
                                <th className="px-6 py-4 font-medium">Domain</th>
                                <th className="px-6 py-4 font-medium">Plan</th>
                                <th className="px-6 py-4 font-medium text-center">Stats</th>
                                <th className="px-6 py-4 font-medium">Registered</th>
                                <th className="px-8 py-4 font-medium text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {tenants.map((tenant) => (
                                <tr key={tenant.id} className="hover:bg-white/[0.02] transition-colors group">
                                    <td className="px-8 py-5">
                                        <div className="flex items-center gap-3">
                                            <div className="h-10 w-10 bg-primary/10 rounded-lg flex items-center justify-center text-primary-foreground">
                                                <Church className="h-5 w-5 text-primary" />
                                            </div>
                                            <span className="text-white font-medium">{tenant.name}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-5 text-white/60 font-mono text-sm">
                                        {tenant.subdomain}.church.org
                                    </td>
                                    <td className="px-6 py-5">
                                        <div className="flex flex-col gap-1">
                                            <span className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-xs text-white w-fit">
                                                {tenant.subscription?.plan?.name || "FREE"}
                                            </span>
                                            <span className={`text-[10px] uppercase font-bold tracking-wider ${tenant.subscription?.status === 'ACTIVE' ? 'text-emerald-500' : 'text-amber-500'
                                                }`}>
                                                {tenant.subscription?.status || "INACTIVE"}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-5">
                                        <div className="flex items-center justify-center gap-4 text-white/40">
                                            <div className="flex items-center gap-1" title="Members">
                                                <Users className="h-4 w-4" />
                                                <span className="text-xs">{tenant._count.members}</span>
                                            </div>
                                            <div className="flex items-center gap-1" title="Events">
                                                <Calendar className="h-4 w-4" />
                                                <span className="text-xs">{tenant._count.events}</span>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-5 text-white/40 text-sm">
                                        {new Date(tenant.createdAt).toLocaleDateString()}
                                    </td>
                                    <td className="px-8 py-5 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <button className="p-2 text-white/40 hover:text-white transition-colors">
                                                <Mail className="h-4 w-4" />
                                            </button>
                                            <button className="p-2 text-white/40 hover:text-white transition-colors">
                                                <ExternalLink className="h-4 w-4" />
                                            </button>
                                            <button className="p-2 text-white/40 hover:text-white transition-colors">
                                                <MoreHorizontal className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
