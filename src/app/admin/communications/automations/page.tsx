import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { Sparkles, Activity, ShieldAlert } from "lucide-react";
import AutomationRuleBuilder from "@/components/admin/communications/AutomationRuleBuilder";

export default async function AutomationsPage() {
    const session = await auth();
    if (!session?.user?.tenantId) return <div>Unauthorized</div>;

    const triggers = await prisma.autoTrigger.findMany({
        where: { tenantId: session.user.tenantId },
        include: { template: true },
        orderBy: { createdAt: "desc" }
    });

    const templates = await prisma.communicationTemplate.findMany({
        where: { tenantId: session.user.tenantId }
    });

    return (
        <div className="p-8 space-y-8 bg-[#020617] min-h-screen text-slate-200">
            <div className="flex justify-between items-start">
                <div>
                    <h1 className="text-4xl font-black italic text-white uppercase tracking-tighter flex items-center gap-4">
                        <Sparkles className="w-8 h-8 text-primary" />
                        Discipleship Automations
                    </h1>
                    <p className="text-slate-500 font-bold mt-2">Manage your Termii SMS and WhatsApp auto-responders.</p>
                </div>
            </div>

            {/* African Integrity Notice */}
            <div className="bg-indigo-900/20 border border-indigo-500/20 p-5 rounded-2xl flex items-center gap-4">
                <div className="p-3 bg-indigo-500/20 rounded-xl">
                    <ShieldAlert className="w-6 h-6 text-indigo-400" />
                </div>
                <div>
                    <h4 className="font-black text-indigo-300">Intelligent DND Bypass Active</h4>
                    <p className="text-slate-400 text-sm font-medium">Messages dispatched via Termii are automatically routed through the Global/DND channel to guarantee delivery to Nigerian numbers blocking generic SMS.</p>
                </div>
            </div>

            <AutomationRuleBuilder initialTriggers={triggers} templates={templates} />
        </div>
    );
}
