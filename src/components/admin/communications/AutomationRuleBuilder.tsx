"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, Plus, ArrowRight, Save, Trash2, Power, PowerOff, MessageSquare, Phone } from "lucide-react";
import { toast } from "sonner";
import { saveAutoTrigger, toggleAutoTrigger } from "@/app/actions/triggers";

const AVAILABLE_EVENTS = [
    { id: "FIRST_TIMER_NEW", label: "New First Timer", desc: "Triggers the morning after a first visit." },
    { id: "BIRTHDAY", label: "Member Birthday", desc: "Triggers on the member's birthday at 8 AM." },
    { id: "ABSENT_3_WEEKS", label: "Absent for 3 Weeks", desc: "Triggers when a regular member misses 3 consecutive weeks." }
];

export default function AutomationRuleBuilder({ initialTriggers, templates }: { initialTriggers: any[], templates: any[] }) {
    const [triggers, setTriggers] = useState(initialTriggers);
    const [isCreating, setIsCreating] = useState(false);
    const [loading, setLoading] = useState(false);

    // Form Stats
    const [selectedEvent, setSelectedEvent] = useState(AVAILABLE_EVENTS[0].id);
    const [selectedTemplate, setSelectedTemplate] = useState(templates[0]?.id || "");
    const [ruleName, setRuleName] = useState("");

    const handleSave = async () => {
        if (!ruleName || !selectedTemplate) {
            toast.error("Please fill in all rule details.");
            return;
        }

        setLoading(true);
        const res = await saveAutoTrigger({
            name: ruleName,
            event: selectedEvent,
            templateId: selectedTemplate,
            isActive: true
        });

        if (res.success) {
            toast.success("Automation rule activated!");
            // Quick local optimism
            setTriggers([{ ...res.data, template: templates.find(t => t.id === selectedTemplate) }, ...triggers]);
            setIsCreating(false);
            setRuleName("");
        } else {
            toast.error(res.error || "Failed to save rule");
        }
        setLoading(false);
    };

    const handleToggle = async (id: string, current: boolean) => {
        const optimistic = triggers.map(t => t.id === id ? { ...t, isActive: !current } : t);
        setTriggers(optimistic);
        
        const res = await toggleAutoTrigger(id, !current);
        if (!res.success) {
            setTriggers(triggers); // Revert
            toast.error("Failed to toggle rule");
        } else {
            toast.success(current ? "Rule paused" : "Rule active");
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-end">
                <button
                    onClick={() => setIsCreating(!isCreating)}
                    className="bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-3 rounded-2xl font-black transition-all flex items-center gap-2 shadow-xl shadow-indigo-900/20"
                >
                    {isCreating ? "Cancel" : "Create New Pipeline"}
                    {!isCreating && <Plus className="w-5 h-5" />}
                </button>
            </div>

            <AnimatePresence>
                {isCreating && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="bg-slate-900/50 border border-slate-800 rounded-[2rem] p-8 overflow-hidden"
                    >
                        <h3 className="text-xl font-black text-white italic mb-6">Build Discipleship Trigger</h3>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                            <div className="space-y-4">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Trigger Name</label>
                                <input
                                    type="text"
                                    value={ruleName}
                                    onChange={(e) => setRuleName(e.target.value)}
                                    placeholder="e.g. Birthday Termii Blast"
                                    className="w-full bg-slate-950/50 border border-slate-800 rounded-xl p-4 text-white focus:border-primary outline-none transition-all font-bold"
                                />
                            </div>

                            <div className="space-y-4">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">When this happens...</label>
                                <select
                                    value={selectedEvent}
                                    onChange={(e) => setSelectedEvent(e.target.value)}
                                    className="w-full bg-slate-950/50 border border-slate-800 rounded-xl p-4 text-white focus:border-primary outline-none transition-all font-bold appearance-none cursor-pointer"
                                >
                                    {AVAILABLE_EVENTS.map(evt => (
                                        <option key={evt.id} value={evt.id}>{evt.label}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="space-y-4">
                                <label className="text-[10px] font-black uppercase tracking-widest text-primary flex items-center gap-2">
                                    <ArrowRight className="w-3 h-3" /> Execute this payload
                                </label>
                                {templates.length === 0 ? (
                                    <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl text-amber-500 text-sm font-bold">
                                        No templates found. Go to Communication to create an SMS or WhatsApp template.
                                    </div>
                                ) : (
                                    <select
                                        value={selectedTemplate}
                                        onChange={(e) => setSelectedTemplate(e.target.value)}
                                        className="w-full bg-slate-950/50 border border-slate-800 rounded-xl p-4 text-white focus:border-primary outline-none transition-all font-bold appearance-none cursor-pointer"
                                    >
                                        <option value="" disabled>Select Template...</option>
                                        {templates.map(t => (
                                            <option key={t.id} value={t.id}>{t.name} ({t.type})</option>
                                        ))}
                                    </select>
                                )}
                            </div>
                        </div>

                        <div className="mt-8 flex justify-end">
                            <button
                                onClick={handleSave}
                                disabled={loading || templates.length === 0}
                                className="bg-emerald-600 hover:bg-emerald-500 text-white px-8 py-4 rounded-2xl font-black transition-all flex items-center gap-2 shadow-xl shadow-emerald-900/30 disabled:opacity-50"
                            >
                                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                                Initialize Pipeline
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {triggers.length === 0 && !isCreating && (
                    <div className="col-span-full py-20 text-center border-2 border-dashed border-slate-800 rounded-[3rem]">
                        <p className="text-slate-500 font-bold mb-4">No automations active.</p>
                        <p className="text-sm text-slate-600">African churches thrive on connection. Set up a First Timer SMS trigger!</p>
                    </div>
                )}
                
                {triggers.map(trigger => (
                    <div key={trigger.id} className={`p-6 rounded-[2rem] border transition-all ${trigger.isActive ? 'bg-slate-900/80 border-slate-700 shadow-xl' : 'bg-slate-900/30 border-slate-800 opacity-70'}`}>
                        <div className="flex justify-between items-start mb-6">
                            <div className="flex items-center gap-3">
                                <div className={`p-3 rounded-xl ${trigger.template?.type === 'WHATSAPP' ? 'bg-emerald-500/20 text-emerald-500' : 'bg-blue-500/20 text-blue-500'}`}>
                                    {trigger.template?.type === 'WHATSAPP' ? <Phone className="w-5 h-5" /> : <MessageSquare className="w-5 h-5" />}
                                </div>
                                <div>
                                    <h3 className="font-black text-white italic line-clamp-1 truncate pr-2 max-w-[150px]">{trigger.name}</h3>
                                    <p className="text-[10px] uppercase font-black tracking-widest text-slate-500 mt-1">{trigger.template?.type || 'SMS'} VIA TERMII</p>
                                </div>
                            </div>
                            
                            <button
                                onClick={() => handleToggle(trigger.id, trigger.isActive)}
                                className={`p-2 rounded-full transition-colors ${trigger.isActive ? 'bg-emerald-500/20 text-emerald-500 hover:bg-amber-500/20 hover:text-amber-500' : 'bg-slate-800 text-slate-500 hover:text-white'}`}
                                title={trigger.isActive ? "Pause automation" : "Activate automation"}
                            >
                                {trigger.isActive ? <Power className="w-4 h-4" /> : <PowerOff className="w-4 h-4" />}
                            </button>
                        </div>

                        <div className="space-y-3 bg-slate-950/50 p-4 rounded-2xl border border-slate-800/50">
                            <div className="flex items-center justify-between text-xs font-bold text-slate-400">
                                <span>Trigger</span>
                                <span className="text-white bg-white/10 px-2 py-1 rounded-md">{AVAILABLE_EVENTS.find(e => e.id === trigger.event)?.label || trigger.event}</span>
                            </div>
                            <div className="flex items-center justify-between text-xs font-bold text-slate-400">
                                <span>Payload</span>
                                <span className="text-purple-400 px-2 py-1 rounded-md bg-purple-500/10 truncate max-w-[120px]">{trigger.template?.name || "Missing"}</span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
