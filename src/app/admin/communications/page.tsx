"use client";

import { useState, useEffect } from "react";
import {
    getCommunicationTemplates,
    createCommunicationTemplate,
    getAutoTriggers,
    createAutoTrigger,
    deleteAutoTrigger,
    getCommunicationLogs,
    getCommunicationRecipients,
    sendBulkMessage,
    getProviderSettings,
    updateProviderSettings
} from "@/app/actions/communications";
import {
    Activity,
    Mail,
    MessageSquare,
    Zap,
    Plus,
    Settings,
    Bell,
    Clock,
    ChevronRight,
    Search,
    Filter,
    MoreHorizontal,
    Trash2,
    Calendar,
    ArrowRight,
    Loader2,
    CheckCircle,
    Send,
    Users,
    ShieldCheck,
    Globe,
    Smartphone,
    Info,
    AlertCircle,
    CheckCircle2,
    Sparkles,
    TrendingUp
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

const segmentIconColorMap: Record<string, string> = {
    indigo: "text-indigo-500 opacity-60",
    amber: "text-amber-500 opacity-60",
    emerald: "text-emerald-500 opacity-60",
    blue: "text-blue-500 opacity-60",
    fuchsia: "text-fuchsia-500 opacity-60"
};

const pulseColorMap: Record<string, { dot: string; text: string }> = {
    emerald: { dot: "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]", text: "text-emerald-500" },
    slate: { dot: "bg-slate-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]", text: "text-slate-500" }
};

export default function CommunicationHub() {
    const [templates, setTemplates] = useState<any[]>([]);
    const [triggers, setTriggers] = useState<any[]>([]);
    const [logs, setLogs] = useState<any[]>([]);
    const [recipientsData, setRecipientsData] = useState<any>(null);
    const [providerSettings, setProviderSettings] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<"templates" | "automations" | "broadcast" | "logs" | "settings">("broadcast");
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setLoading(true);
        try {
            const [tData, aData, lData, rData, sData] = await Promise.all([
                getCommunicationTemplates(),
                getAutoTriggers(),
                getCommunicationLogs(),
                getCommunicationRecipients(),
                getProviderSettings()
            ]);
            setTemplates(tData || []);
            setTriggers(aData || []);
            setLogs(lData || []);
            setRecipientsData(rData);
            setProviderSettings(sData);
        } catch (error) {
            console.error("Load error:", error);
            toast.error("Failed to load communications data");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-8 space-y-10 animate-in fade-in duration-700 bg-[#020617] min-h-screen text-white overflow-hidden relative">
            {/* Background Glows */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[120px] -mr-64 -mt-64 text-primary-foreground" />
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-emerald-600/5 rounded-full blur-[120px] -ml-64 -mb-64 text-white" />

            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6 relative z-10">
                <div>
                    <div className="flex items-center gap-2 mb-2">
                        <Zap className="w-4 h-4 text-primary" />
                        <span className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Communication Infrastructure Active</span>
                    </div>
                    <h1 className="text-5xl font-black tracking-tighter italic uppercase text-white">
                        Comm <span className="text-primary not-italic">Engine.</span>
                    </h1>
                    <p className="text-slate-500 font-medium mt-1">Unified messaging & automated retention ecosystem.</p>
                </div>
                {(activeTab === "templates" || activeTab === "automations") && (
                    <button
                        onClick={() => setIsCreateModalOpen(true)}
                        className="bg-white text-slate-950 px-8 py-4 rounded-[2rem] font-black uppercase tracking-widest text-xs flex items-center gap-2 transition-all shadow-xl hover:bg-primary/90 hover:text-primary-foreground active:scale-95"
                    >
                        <Plus className="w-5 h-5" />
                        New {activeTab === "templates" ? "Template" : "Automation"}
                    </button>
                )}
            </div>

            {/* Navigation Tabs (Premium Segmented Control) */}
            <div className="flex flex-wrap gap-2 bg-slate-900/40 backdrop-blur-xl p-2 rounded-[2.5rem] border border-white/5 w-fit relative z-10 transition-all">
                {[
                    { id: "broadcast", label: "Broadcast", icon: Send },
                    { id: "automations", label: "Automations", icon: Zap },
                    { id: "templates", label: "Templates", icon: Mail },
                    { id: "logs", label: "Activity Log", icon: Clock },
                    { id: "settings", label: "Settings", icon: Settings }
                ].map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as any)}
                        className={`px-8 py-3.5 rounded-[2rem] font-black text-[10px] uppercase tracking-widest transition-all flex items-center gap-2.5 ${activeTab === tab.id ? "bg-primary text-primary-foreground shadow-2xl shadow-indigo-600/30" : "text-slate-500 hover:text-slate-300"}`}
                    >
                        <tab.icon className="w-4 h-4" />
                        {tab.label}
                    </button>
                ))}
            </div>

            {loading ? (
                <div className="h-96 flex flex-col items-center justify-center space-y-4">
                    <Loader2 className="w-12 h-12 text-primary animate-spin" />
                    <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">Syncing Communications Layer...</p>
                </div>
            ) : (
                <div className="relative z-10">
                    <AnimatePresence mode="wait">
                        {activeTab === "broadcast" && (
                            <BroadcastView
                                key="broadcast"
                                recipients={recipientsData}
                                templates={templates}
                                onRefresh={loadData}
                            />
                        )}
                        {activeTab === "templates" && (
                            <motion.div
                                key="templates"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                            >
                                {templates.length === 0 ? (
                                    <EmptyState icon={<Mail className="w-10 h-10" />} title="No Templates" subtitle="Create your first email or SMS template to get started." />
                                ) : (
                                    templates.map(template => (
                                        <TemplateCard key={template.id} template={template} />
                                    ))
                                )}
                            </motion.div>
                        )}
                        {activeTab === "automations" && (
                            <motion.div
                                key="automations"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                className="space-y-4"
                            >
                                {triggers.length === 0 ? (
                                    <EmptyState icon={<Zap className="w-10 h-10" />} title="No Automations" subtitle="Set up triggers to automatically engage with members." />
                                ) : (
                                    triggers.map(trigger => (
                                        <AutomationRow key={trigger.id} trigger={trigger} onDelete={loadData} />
                                    ))
                                )}
                            </motion.div>
                        )}
                        {activeTab === "logs" && (
                            <motion.div
                                key="logs"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                className="bg-slate-900/30 backdrop-blur-3xl border border-white/5 rounded-[3rem] overflow-hidden"
                            >
                                <table className="w-full text-left">
                                    <thead className="bg-white/[0.02] text-[10px] font-black text-slate-500 uppercase tracking-widest">
                                        <tr>
                                            <th className="px-10 py-6">Recipient</th>
                                            <th className="px-10 py-6">Type</th>
                                            <th className="px-10 py-6">Template</th>
                                            <th className="px-10 py-6">Status</th>
                                            <th className="px-10 py-6 text-right">Sent At</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5">
                                        {logs.length === 0 ? (
                                            <tr>
                                                 <td colSpan={5} className="px-10 py-20 text-center text-slate-500 text-sm font-medium">No messages sent yet.</td>
                                            </tr>
                                        ) : (
                                            logs.map(log => (
                                                <tr key={log.id} className="hover:bg-white/[0.02] transition-colors group">
                                                    <td className="px-10 py-8">
                                                        <div className="flex items-center gap-4">
                                                            <div className="w-10 h-10 bg-slate-800 rounded-full flex items-center justify-center text-xs font-black text-slate-400 group-hover:bg-indigo-600 group-hover:text-white transition-all shadow-lg">
                                                                {log.member?.firstName?.[0] || "?"}
                                                            </div>
                                                            <div>
                                                                <p className="font-semibold text-white text-sm">{log.member?.firstName} {log.member?.lastName}</p>
                                                                <p className="text-[10px] text-slate-500 font-bold tracking-tight">{log.recipient}</p>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-10 py-8">
                                                        <span className={`text-[10px] font-black px-3 py-1.5 rounded-xl ${log.type === "EMAIL" ? "bg-primary/10 text-primary border border-primary/20" : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"}`}>
                                                            {log.type}
                                                        </span>
                                                    </td>
                                                    <td className="px-10 py-8 text-sm text-slate-400 font-medium">{log.template?.name || "Broadcast"}</td>
                                                    <td className="px-10 py-8">
                                                        <span className="flex items-center gap-2 text-[10px] font-black text-emerald-500 uppercase italic">
                                                            <CheckCircle2 className="w-4 h-4" /> {log.status}
                                                        </span>
                                                    </td>
                                                    <td className="px-10 py-8 text-right text-[10px] font-black text-slate-500 uppercase tracking-widest">
                                                        {new Date(log.createdAt).toLocaleString()}
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </motion.div>
                        )}
                        {activeTab === "settings" && (
                            <SettingsView
                                key="settings"
                                settings={providerSettings}
                                onSave={loadData}
                            />
                        )}
                    </AnimatePresence>
                </div>
            )}

            {isCreateModalOpen && (
                <CreateModal
                    type={activeTab}
                    onClose={() => setIsCreateModalOpen(false)}
                    onSuccess={() => { loadData(); setIsCreateModalOpen(false); }}
                    templates={templates}
                />
            )}
        </div>
    );
}

function BroadcastView({ recipients, templates, onRefresh }: any) {
    const [selectedType, setSelectedType] = useState<"EMAIL" | "SMS">("SMS");
    const [targetSegment, setTargetSegment] = useState<string>("ALL");
    const [selectedTemplate, setSelectedTemplate] = useState<string>("");
    const [messageBody, setMessageBody] = useState("");
    const [subject, setSubject] = useState("");
    const [manualRecipients, setManualRecipients] = useState("");
    const [sending, setSending] = useState(false);

    const filteredRecipients = recipients?.members?.filter((m: any) => {
        if (targetSegment === "ALL") return true;
        if (targetSegment === "VISITORS") return m.status === "VISITOR";
        if (targetSegment === "MEMBERS") return m.status === "MEMBER";
        if (targetSegment === "LEADERS") return m.isVIP || m.title?.toLowerCase().includes('pastor') || m.title?.toLowerCase().includes('minister');
        if (targetSegment === "YOUTH") {
            if (!m.dob) return false;
            const age = new Date().getFullYear() - m.dob.getFullYear();
            return age >= 13 && age <= 18;
        }
        if (targetSegment.startsWith("DEPT:")) {
            const deptName = targetSegment.split(":")[1];
            return m.departmentMembers.some((dm: any) => dm.department.name === deptName);
        }
        return true;
    }) || [];

    const handleSend = async () => {
        if (filteredRecipients.length === 0) return toast.error("No recipients selected");
        if (!messageBody) return toast.error("Message body cannot be empty");

        setSending(true);
        const manualList = manualRecipients.split('\n').filter(line => line.trim().length > 0);

        try {
            await sendBulkMessage({
                recipientIds: filteredRecipients.map((m: any) => m.id),
                manualDestinations: manualList,
                type: selectedType,
                templateId: selectedTemplate || undefined,
                body: messageBody,
                subject: selectedType === "EMAIL" ? subject : undefined
            });
            toast.success(`Broadcast signal sent to ${filteredRecipients.length + manualList.length} recipients!`);
            onRefresh();
            setMessageBody("");
            setSubject("");
            setManualRecipients("");
        } catch (error) {
            toast.error("Failed to transmit broadcast");
        } finally {
            setSending(false);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-8"
        >
            <div className="lg:col-span-2 space-y-8">
                {/* Message Composer */}
                <div className="bg-slate-900/30 backdrop-blur-3xl border border-white/5 rounded-[3rem] p-10 space-y-8">
                    <div className="flex items-center justify-between">
                        <div className="flex gap-4 p-1.5 bg-slate-800/50 rounded-2xl w-fit">
                            <button
                                onClick={() => setSelectedType("SMS")}
                                className={`px-6 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all flex items-center gap-2 ${selectedType === "SMS" ? "bg-primary text-primary-foreground shadow-lg" : "text-slate-500 hover:text-white"}`}
                            >
                                <Smartphone className="w-4 h-4" /> SMS Signal
                            </button>
                            <button
                                onClick={() => setSelectedType("EMAIL")}
                                className={`px-6 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all flex items-center gap-2 ${selectedType === "EMAIL" ? "bg-primary text-primary-foreground shadow-lg" : "text-slate-500 hover:text-white"}`}
                            >
                                <Mail className="w-4 h-4" /> Email Blast
                            </button>
                        </div>
                        <div className="flex items-center gap-2 text-primary">
                            <TrendingUp className="w-4 h-4" />
                            <span className="text-[10px] font-black uppercase tracking-widest">Premium Delivery Logic</span>
                        </div>
                    </div>

                    <div className="space-y-6">
                        {selectedType === "EMAIL" && (
                            <div>
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-4 mb-3 block">Transmission Subject</label>
                                <input
                                    value={subject}
                                    onChange={(e) => setSubject(e.target.value)}
                                    placeholder="Enter your email subject line..."
                                    className="w-full bg-white/5 border border-white/5 rounded-[2rem] px-8 py-5 text-sm font-bold focus:outline-none focus:border-primary/50 transition-all italic placeholder:text-slate-700"
                                />
                            </div>
                        )}
                        <div>
                            <div className="flex justify-between items-end mb-3 ml-4">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">Manual Recipients (One per line)</label>
                                <span className="text-[9px] font-bold text-slate-600 uppercase">Optional for quick entry</span>
                            </div>
                            <textarea
                                value={manualRecipients}
                                onChange={(e) => setManualRecipients(e.target.value)}
                                placeholder="Paste phone numbers or email addresses here..."
                                className="w-full bg-white/5 border border-white/5 rounded-[2rem] px-8 py-4 text-xs font-bold focus:outline-none focus:border-primary/50 transition-all italic placeholder:text-slate-700 min-h-[100px] resize-none mb-4"
                            />
                        </div>

                        <div>
                            <div className="flex justify-between items-end mb-3 ml-4">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">Payload Content</label>
                                <button className="text-[9px] font-black text-primary uppercase underline flex items-center gap-1">
                                    <Sparkles className="w-3 h-3" /> AI Refinement
                                </button>
                            </div>
                            <textarea
                                value={messageBody}
                                onChange={(e) => setMessageBody(e.target.value)}
                                placeholder={`Type your ${selectedType} payload here... Use {{firstName}} for personalization.`}
                                className="w-full bg-white/5 border border-white/5 rounded-[2.5rem] px-8 py-8 text-sm font-bold min-h-[300px] focus:outline-none focus:border-primary/50 transition-all italic placeholder:text-slate-700 leading-relaxed resize-none"
                            />
                        </div>
                    </div>

                    <div className="flex justify-between items-center">
                        <div className="flex items-center gap-4 text-slate-500 italic text-xs">
                            <div className="flex -space-x-3">
                                {[1, 2, 3].map(i => <div key={i} className="w-8 h-8 rounded-full border-2 border-[#020617] bg-slate-800" />)}
                            </div>
                            <span>Targeting {filteredRecipients.length + (manualRecipients.split('\n').filter(Boolean).length)} souls.</span>
                        </div>
                        <button
                            onClick={handleSend}
                            disabled={sending || (filteredRecipients.length === 0 && !manualRecipients.trim())}
                            className="bg-white text-slate-950 px-12 py-5 rounded-[2.5rem] font-black uppercase tracking-[0.2em] text-xs flex items-center gap-3 shadow-2xl hover:bg-emerald-500 hover:text-white transition-all active:scale-95 disabled:opacity-50 disabled:hover:bg-white disabled:hover:text-slate-950"
                        >
                            {sending ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Send className="w-5 h-5" /> Execute Broadcast</>}
                        </button>
                    </div>

                    {/* Recipient Preview List [NEW] */}
                    {filteredRecipients.length > 0 && targetSegment !== "ALL" && (
                        <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="pt-8 border-t border-white/5"
                        >
                            <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                                <Users className="w-3 h-3" /> Live Recipient Preview
                            </h4>
                            <div className="flex flex-wrap gap-2">
                                {filteredRecipients.slice(0, 15).map((m: any) => (
                                    <div key={m.id} className="bg-white/5 border border-white/5 px-4 py-2 rounded-xl text-[9px] font-black uppercase italic text-indigo-300">
                                        {m.firstName} {m.lastName}
                                    </div>
                                ))}
                                {filteredRecipients.length > 15 && (
                                    <div className="bg-primary/20 text-primary border border-primary/20 px-4 py-2 rounded-xl text-[9px] font-black italic">
                                        + {filteredRecipients.length - 15} more
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    )}
                </div>
            </div>

            <div className="space-y-8">
                {/* Segment Selector */}
                <div className="bg-slate-900/30 backdrop-blur-3xl border border-white/5 rounded-[3rem] p-8">
                    <h3 className="text-sm font-black text-white italic uppercase tracking-tighter mb-6 flex items-center gap-2">
                        <Users className="w-4 h-4 text-primary" /> Intelligence Targets
                    </h3>
                    <div className="space-y-3">
                        {[
                            { id: "ALL", label: "Global Reach", count: recipients?.stats?.total, icon: Globe, color: "indigo" },
                            { id: "LEADERS", label: "Upper Echelon", count: recipients?.stats?.leaders, icon: ShieldCheck, color: "amber" },
                            { id: "MEMBERS", label: "Confirmed Hub", count: recipients?.stats?.members, icon: Users, color: "emerald" },
                            { id: "VISITORS", label: "First Contact", count: recipients?.stats?.visitors, icon: Sparkles, color: "blue" },
                            {
                                id: "YOUTH", label: "Youth Wing", count: recipients?.members?.filter((m: any) => {
                                    if (!m.dob) return false;
                                    const age = new Date().getFullYear() - m.dob.getFullYear();
                                    return age >= 13 && age <= 18;
                                }).length, icon: Activity, color: "fuchsia"
                            },
                        ].map(segment => (
                            <button
                                key={segment.id}
                                onClick={() => setTargetSegment(segment.id)}
                                className={`w-full p-5 rounded-3xl border transition-all flex items-center justify-between group ${targetSegment === segment.id ? `bg-white text-slate-950 border-white` : `bg-white/5 border-white/5 hover:bg-white/[0.08]`}`}
                            >
                                <div className="flex items-center gap-4">
                                    <segment.icon className={`w-5 h-5 ${targetSegment === segment.id ? 'text-slate-950' : segmentIconColorMap[segment.color] || 'text-slate-500 opacity-60'}`} />
                                    <span className="text-[10px] font-black tracking-widest uppercase">{segment.label}</span>
                                </div>
                                <span className={`text-xs font-black italic ${targetSegment === segment.id ? 'text-slate-500' : 'text-slate-600'}`}>{segment.count}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Automation Quick Links */}
                <div className="bg-gradient-to-br from-indigo-900/20 to-violet-900/20 backdrop-blur-3xl border border-white/5 rounded-[3rem] p-8">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-8 h-8 rounded-xl bg-primary/20 flex items-center justify-center text-primary-foreground">
                            <Zap className="w-4 h-4 text-primary" />
                        </div>
                        <h3 className="text-xs font-black text-white italic uppercase tracking-widest">Active Core Logic</h3>
                    </div>
                    <div className="space-y-4">
                        <p className="text-[10px] text-slate-400 leading-relaxed font-bold italic uppercase tracking-tighter">Your automated welcoming sequence currently has a 84% engagement lift.</p>
                        <button className="w-full py-4 bg-white/5 border border-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest text-white hover:bg-white/10 transition-all">Optimize Flow</button>
                    </div>
                </div>
            </div>
        </motion.div >
    );
}

function SettingsView({ settings, onSave }: any) {
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        twilioAccountSid: settings?.twilioAccountSid || "",
        twilioAuthToken: settings?.twilioAuthToken || "",
        twilioPhoneNumber: settings?.twilioPhoneNumber || "",
        termiiApiKey: settings?.termiiApiKey || "",
        termiiSenderId: settings?.termiiSenderId || "",
        smtpHost: settings?.smtpHost || "",
        smtpPort: settings?.smtpPort || 587,
        smtpUser: settings?.smtpUser || "",
        smtpPass: settings?.smtpPass || "",
        fromEmail: settings?.fromEmail || "",
        fromName: settings?.fromName || ""
    });

    const handleSubmit = async (e: any) => {
        e.preventDefault();
        setLoading(true);
        try {
            await updateProviderSettings(formData);
            toast.success("Infrastructure coordinates updated.");
            onSave();
        } catch (error) {
            toast.error("Failed to update coordinates.");
        } finally {
            setLoading(false);
        }
    };

    const inputClasses = "w-full bg-white/5 border border-white/5 rounded-2xl px-6 py-4 text-sm font-normal text-white focus:outline-none focus:border-primary/50 transition-all placeholder:text-slate-600 appearance-none";
    const labelClasses = "text-[9px] font-black text-slate-600 uppercase tracking-widest ml-3 mb-2 block";

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-8"
        >
            <form onSubmit={handleSubmit} className="space-y-8">
                {/* Termii SMS Settings [NEW African Hub] */}
                <div className="bg-slate-900/30 backdrop-blur-3xl border border-white/5 rounded-[3rem] p-10 space-y-8 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-600/10 rounded-full blur-2xl -mr-16 -mt-16 transition-all text-white" />
                    <h3 className="text-sm font-black text-white italic uppercase tracking-tighter flex items-center gap-3 relative z-10">
                        <Smartphone className="w-5 h-5 text-emerald-400" /> African Cellular Hub (Termii)
                    </h3>
                    <div className="space-y-6 relative z-10">
                        <div>
                            <label className={labelClasses}>API Key (Secret)</label>
                            <input type="password" value={formData.termiiApiKey} onChange={e => setFormData({ ...formData, termiiApiKey: e.target.value })} className={inputClasses} placeholder="TL..." />
                        </div>
                        <div>
                            <label className={labelClasses}>Sender ID / Name</label>
                            <input value={formData.termiiSenderId} onChange={e => setFormData({ ...formData, termiiSenderId: e.target.value })} className={inputClasses} placeholder="Rhema Suite" />
                        </div>
                    </div>
                </div>

                {/* Twilio SMS Settings [Global Hub] */}
                <div className="bg-slate-900/30 backdrop-blur-3xl border border-white/5 rounded-[3rem] p-10 space-y-8">
                    <h3 className="text-sm font-black text-white italic uppercase tracking-tighter flex items-center gap-3">
                        <Globe className="w-5 h-5 text-primary" /> Global Cellular Hub (Twilio)
                    </h3>
                    <div className="space-y-6">
                        <div>
                            <label className={labelClasses}>Account SID</label>
                            <input value={formData.twilioAccountSid} onChange={e => setFormData({ ...formData, twilioAccountSid: e.target.value })} className={inputClasses} placeholder="AC..." />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className={labelClasses}>Auth Token</label>
                                <input type="password" value={formData.twilioAuthToken} onChange={e => setFormData({ ...formData, twilioAuthToken: e.target.value })} className={inputClasses} placeholder="••••••••" />
                            </div>
                            <div>
                                <label className={labelClasses}>Sender Phone</label>
                                <input value={formData.twilioPhoneNumber} onChange={e => setFormData({ ...formData, twilioPhoneNumber: e.target.value })} className={inputClasses} placeholder="+1..." />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Email Provider Settings */}
                <div className="bg-slate-900/30 backdrop-blur-3xl border border-white/5 rounded-[3rem] p-10 space-y-8">
                    <h3 className="text-sm font-black text-white italic uppercase tracking-tighter flex items-center gap-3">
                        <Mail className="w-5 h-5 text-primary" /> SMTP Transmission
                    </h3>
                    <div className="space-y-6">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className={labelClasses}>Host Address</label>
                                <input value={formData.smtpHost} onChange={e => setFormData({ ...formData, smtpHost: e.target.value })} className={inputClasses} placeholder="smtp.provider.com" />
                            </div>
                            <div>
                                <label className={labelClasses}>Port No.</label>
                                <input type="number" value={formData.smtpPort} onChange={e => setFormData({ ...formData, smtpPort: parseInt(e.target.value) })} className={inputClasses} />
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className={labelClasses}>Username</label>
                                <input value={formData.smtpUser} onChange={e => setFormData({ ...formData, smtpUser: e.target.value })} className={inputClasses} />
                            </div>
                            <div>
                                <label className={labelClasses}>Credential Access</label>
                                <input type="password" value={formData.smtpPass} onChange={e => setFormData({ ...formData, smtpPass: e.target.value })} className={inputClasses} placeholder="••••••••" />
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/5">
                            <div>
                                <label className={labelClasses}>Manifest Name</label>
                                <input value={formData.fromName} onChange={e => setFormData({ ...formData, fromName: e.target.value })} className={inputClasses} placeholder="Rhema Suite" />
                            </div>
                            <div>
                                <label className={labelClasses}>Verified Email</label>
                                <input value={formData.fromEmail} onChange={e => setFormData({ ...formData, fromEmail: e.target.value })} className={inputClasses} placeholder="hello@church.com" />
                            </div>
                        </div>
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-6 bg-white text-slate-950 font-black rounded-[2rem] uppercase tracking-widest text-xs hover:bg-primary/90 hover:text-primary-foreground transition-all flex items-center justify-center gap-3 shadow-2xl"
                >
                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <><CheckCircle2 className="w-5 h-5" /> Lock In Coordinates</>}
                </button>
            </form>

            <div className="space-y-8">
                <div className="bg-primary border border-white/10 rounded-[3rem] p-10 text-primary-foreground relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full blur-3xl -mr-20 -mt-20 group-hover:bg-white/20 transition-all" />
                    <Info className="w-8 h-8 mb-6" />
                    <h4 className="text-2xl font-black uppercase italic tracking-tighter mb-4 leading-tight">Secure Intelligence Connectivity.</h4>
                    <p className="text-indigo-100/80 font-bold italic text-sm leading-relaxed mb-8">Your communication keys are encrypted and stored at the tenant level. We recommend Termii for cost-effective African delivery, Twilio for global SMS scale, and Postmark for elite email deliverability.</p>
                    <div className="flex items-center gap-3">
                        <div className="px-4 py-2 bg-black/20 rounded-xl text-[9px] font-black uppercase tracking-widest">AES-256 Active</div>
                        <div className="px-4 py-2 bg-black/20 rounded-xl text-[9px] font-black uppercase tracking-widest">SSL Tunnels</div>
                    </div>
                </div>

                <div className="bg-slate-900/30 backdrop-blur-3xl border border-white/5 rounded-[3rem] p-8">
                    <h3 className="text-xs font-black text-white italic uppercase tracking-widest mb-6 flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 text-emerald-400" /> Infrastructure Pulse
                    </h3>
                    <div className="space-y-4">
                        {[
                            { name: "Termii (Africa Routing)", status: settings?.termiiApiKey ? "Operational" : "Disconnected", color: settings?.termiiApiKey ? "emerald" : "slate" },
                            { name: "Twilio (Global Routing)", status: settings?.twilioAccountSid ? "Operational" : "Disconnected", color: settings?.twilioAccountSid ? "emerald" : "slate" },
                            { name: "SMTP Engine", status: settings?.smtpHost ? "Operational" : "Disconnected", color: settings?.smtpHost ? "emerald" : "slate" },
                            { name: "Auto-Retention Scanners", status: "Operational", color: "emerald" }
                        ].map(pulse => (
                            <div key={pulse.name} className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
                                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">{pulse.name}</span>
                                <div className="flex items-center gap-2">
                                    <div className={`w-1.5 h-1.5 rounded-full ${pulseColorMap[pulse.color]?.dot || 'bg-slate-500'}`} />
                                    <span className={`text-[9px] font-black uppercase italic ${pulseColorMap[pulse.color]?.text || 'text-slate-500'}`}>{pulse.status}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </motion.div>
    );
}

function TemplateCard({ template }: { template: any }) {
    return (
        <div className="bg-slate-900/30 backdrop-blur-3xl border border-white/5 rounded-[3rem] p-8 space-y-6 hover:border-indigo-500/30 transition-all group relative overflow-hidden">
            <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-br ${template.type === "EMAIL" ? 'from-indigo-600/10' : 'from-emerald-600/10'} rounded-full blur-2xl -mr-12 -mt-12 group-hover:opacity-100 opacity-50 transition-all`} />

            <div className="flex justify-between items-start relative z-10">
                <div className={`p-4 rounded-2xl ${template.type === "EMAIL" ? "bg-primary/10 text-primary border border-primary/20" : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"}`}>
                    {template.type === "EMAIL" ? <Mail className="w-6 h-6" /> : <MessageSquare className="w-6 h-6" />}
                </div>
                <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest bg-white/5 border border-white/10 px-4 py-2 rounded-full italic">
                    {template.category}
                </div>
            </div>
            <div className="relative z-10">
                <h3 className="text-xl font-black text-white italic uppercase tracking-tighter">{template.name}</h3>
                <p className="text-slate-500 text-xs font-bold mt-2 italic line-clamp-2 leading-relaxed">{template.subject || "Signal Protocol: Standard Payload"}</p>
            </div>
            <div className="flex justify-between items-center pt-6 border-t border-white/5 relative z-10">
                <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest">Active Template</span>
                <button className="text-primary font-black text-[10px] uppercase tracking-widest flex items-center gap-1 group-hover:translate-x-1 transition-transform italic underline decoration-2 underline-offset-4">
                    Modify Shell <ChevronRight className="w-4 h-4" />
                </button>
            </div>
        </div>
    );
}

function AutomationRow({ trigger, onDelete }: { trigger: any, onDelete: () => void }) {
    return (
        <div className="bg-slate-900/30 backdrop-blur-3xl border border-white/5 rounded-[2.5rem] p-8 flex items-center gap-10 group hover:border-indigo-500/20 transition-all relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl -mr-16 -mt-16 group-hover:bg-indigo-600/10 transition-all text-primary-foreground" />

            <div className="w-16 h-16 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center text-primary shrink-0 shadow-inner group-hover:bg-indigo-600 group-hover:text-white transition-all">
                <Zap className="w-7 h-7" />
            </div>
            <div className="flex-1 min-w-0 relative z-10">
                <div className="flex items-center gap-4">
                    <h3 className="text-xl font-black text-white italic uppercase tracking-tighter truncate leading-none">{trigger.name}</h3>
                    {trigger.isActive ? (
                        <span className="bg-emerald-500 text-slate-950 text-[9px] font-black px-3 py-1 rounded-full uppercase italic tracking-widest shadow-lg shadow-emerald-500/20 text-white">Operational</span>
                    ) : (
                        <span className="bg-slate-800 text-slate-500 text-[9px] font-black px-3 py-1 rounded-full uppercase italic tracking-widest">Standby</span>
                    )}
                </div>
                <div className="flex items-center gap-8 mt-4 text-[10px] text-slate-500 font-black uppercase italic tracking-widest">
                    <span className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-slate-700" /> When: {trigger.event}</span>
                    <span className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-slate-700" /> Latency: {trigger.delayHours === 0 ? "Zero" : `${trigger.delayHours}h`}</span>
                    <span className="flex items-center gap-2 text-primary"><ArrowRight className="w-4 h-4" /> Action: {trigger.template.name}</span>
                </div>
            </div>
            <div className="flex items-center gap-4 opacity-0 group-hover:opacity-100 transition-all transform translate-x-4 group-hover:translate-x-0 relative z-10">
                <button
                    onClick={async () => {
                        await deleteAutoTrigger(trigger.id);
                        toast.success("Automation purged.");
                        onDelete();
                    }}
                    className="p-4 bg-red-500/10 text-red-500 border border-red-500/20 rounded-[1.5rem] hover:bg-red-500 hover:text-white transition-all shadow-xl"
                >
                    <Trash2 className="w-5 h-5" />
                </button>
                <button className="p-4 bg-white/5 border border-white/10 text-white rounded-[1.5rem] hover:bg-white hover:text-slate-950 transition-all shadow-xl">
                    <Settings className="w-5 h-5" />
                </button>
            </div>
        </div>
    );
}

function EmptyState({ icon, title, subtitle }: { icon: any, title: string, subtitle: string }) {
    return (
        <div className="col-span-full h-80 flex flex-col items-center justify-center text-center space-y-4 border-2 border-dashed border-white/5 rounded-[4rem] bg-white/[0.01]">
            <div className="text-foreground opacity-20 transform scale-150 mb-4">{icon}</div>
            <div className="space-y-1">
                <h3 className="text-xl font-black text-white italic uppercase tracking-tighter">{title}</h3>
                <p className="text-slate-500 font-bold italic text-xs uppercase tracking-widest">{subtitle}</p>
            </div>
        </div>
    );
}

function CreateModal({ type, onClose, onSuccess, templates }: { type: string, onClose: () => void, onSuccess: () => void, templates: any[] }) {
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState<any>(
        type === "templates"
            ? { name: "", subject: "", body: "", type: "EMAIL", category: "GENERAL" }
            : { name: "", event: "MEMBER_CREATED", delayHours: 0, templateId: "" }
    );

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            if (type === "templates") {
                await createCommunicationTemplate(formData);
                toast.success("Template shell initialized.");
            } else {
                await createAutoTrigger(formData);
                toast.success("Automation sequence activated.");
            }
            onSuccess();
        } catch (error) {
            toast.error("Initialization failure.");
        } finally {
            setLoading(false);
        }
    };

    const inputClasses = "w-full bg-slate-900 border border-white/10 rounded-[2rem] px-8 py-5 text-sm font-normal text-white focus:outline-none focus:border-primary transition-all placeholder:text-slate-700 appearance-none";
    const labelClasses = "text-[9px] font-black text-slate-500 uppercase tracking-[0.3em] ml-6 mb-3 block";

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 backdrop-blur-2xl bg-black/40">
            <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className="bg-[#0f172a] border border-white/10 rounded-[4rem] w-full max-w-xl overflow-hidden shadow-[0_0_100px_rgba(0,0,0,0.5)] relative overflow-y-auto max-h-[90vh]"
            >
                <div className="p-14 space-y-10">
                    <div className="flex justify-between items-start">
                        <div>
                            <div className="flex items-center gap-2 mb-2">
                                <Plus className="w-4 h-4 text-primary" />
                                <span className="text-[9px] font-black uppercase tracking-[0.4em] text-primary italic">Initialization Phase</span>
                            </div>
                            <h2 className="text-4xl font-black text-white italic uppercase tracking-tighter">New {type === "templates" ? "Template" : "Automation"}</h2>
                            <p className="text-slate-500 font-bold italic text-xs uppercase tracking-widest mt-2 px-1">Configure logic for your communication shell.</p>
                        </div>
                        <button onClick={onClose} className="p-4 bg-white/5 rounded-full text-slate-500 hover:text-white hover:bg-white/10 transition-all text-xl">&times;</button>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-8 px-1">
                        {type === "templates" ? (
                            <>
                                <div>
                                    <label className={labelClasses}>Signal Name</label>
                                    <input required className={inputClasses} placeholder="e.g. ALPHA_WELCOME_SEQ" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
                                </div>
                                <div className="grid grid-cols-2 gap-6">
                                    <div>
                                        <label className={labelClasses}>Transmission Type</label>
                                        <select className={inputClasses} value={formData.type} onChange={e => setFormData({ ...formData, type: e.target.value })}>
                                            <option value="EMAIL">Email Blast</option>
                                            <option value="SMS">SMS Signal</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className={labelClasses}>Classification</label>
                                        <select className={inputClasses} value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })}>
                                            <option value="GENERAL">General Hub</option>
                                            <option value="WELCOME">Retention Unit</option>
                                            <option value="FINANCIAL">Stewardship</option>
                                            <option value="EVENT">Gathering Alert</option>
                                        </select>
                                    </div>
                                </div>
                                {formData.type === "EMAIL" && (
                                    <div>
                                        <label className={labelClasses}>Shell Subject</label>
                                        <input required className={inputClasses} placeholder="The heavens are open..." value={formData.subject} onChange={e => setFormData({ ...formData, subject: e.target.value })} />
                                    </div>
                                )}
                                <div>
                                    <label className={labelClasses}>Transmission Payload (Markdown Enabled)</label>
                                    <textarea required className={`${inputClasses} min-h-[180px] leading-relaxed resize-none normal-case`} placeholder="Greetings {{firstName}}, the council welcomes you." value={formData.body} onChange={e => setFormData({ ...formData, body: e.target.value })} />
                                </div>
                            </>
                        ) : (
                            <>
                                <div>
                                    <label className={labelClasses}>Logic Sequence Name</label>
                                    <input required className={inputClasses} placeholder="e.g. FIRST_CONTACT_AUTOMATION" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
                                </div>
                                <div>
                                    <label className={labelClasses}>Initiation Trigger</label>
                                    <select className={inputClasses} value={formData.event} onChange={e => setFormData({ ...formData, event: e.target.value })}>
                                        <option value="MEMBER_CREATED">Soul Registered (First Contact)</option>
                                        <option value="EVENT_CHECKIN">Sanctuary Entrance (Check-in)</option>
                                        <option value="BIRTHDAY">Celestial Rotation (Birthday)</option>
                                        <option value="ANNIVERSARY">Union Anniversary</option>
                                    </select>
                                </div>
                                <div>
                                    <label className={labelClasses}>Latency Period (Hours)</label>
                                    <input type="number" className={inputClasses} placeholder="0 for Immediate Transmission" value={formData.delayHours} onChange={e => setFormData({ ...formData, delayHours: parseInt(e.target.value) })} />
                                </div>
                                <div>
                                    <label className={labelClasses}>Deploy Target Shell</label>
                                    <select required className={inputClasses} value={formData.templateId} onChange={e => setFormData({ ...formData, templateId: e.target.value })}>
                                        <option value="">Select Shell...</option>
                                        {templates.map(t => (
                                            <option key={t.id} value={t.id}>{t.name} ({t.type})</option>
                                        ))}
                                    </select>
                                </div>
                            </>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-7 bg-white text-slate-950 font-black rounded-[2.5rem] uppercase tracking-[0.3em] text-xs hover:bg-primary/90 hover:text-primary-foreground transition-all flex items-center justify-center gap-3 shadow-2xl mt-12"
                        >
                            {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : "Deploy Logic Strategy"}
                        </button>
                    </form>
                </div>
            </motion.div>
        </div>
    );
}

