"use client";

import { useEffect, useState } from "react";
import { getSmsTemplates } from "@/app/actions/communications";
import { FileText, Loader2, Plus, Settings2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import SmsTemplateManager from "./SmsTemplateManager";

export default function TemplateSelector({ onSelect }: { onSelect: (body: string) => void }) {
    const [templates, setTemplates] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isManagerOpen, setIsManagerOpen] = useState(false);
    const [selectedTemplate, setSelectedTemplate] = useState<any>(null);

    const fetchTemplates = () => {
        setLoading(true);
        getSmsTemplates().then(res => {
            setTemplates(res);
            setLoading(false);
        });
    };

    useEffect(() => {
        fetchTemplates();
    }, []);

    const handleEdit = (e: React.MouseEvent, template: any) => {
        e.stopPropagation();
        setSelectedTemplate(template);
        setIsManagerOpen(true);
    };

    const handleCreate = () => {
        setSelectedTemplate(null);
        setIsManagerOpen(true);
    };

    if (loading && templates.length === 0) return <div className="flex gap-2 animate-pulse"><div className="h-8 w-24 bg-slate-100 rounded-lg"></div></div>;

    if (templates.length === 0) return (
        <div className="text-xs text-slate-400 italic flex items-center gap-2">
            No templates saved yet.
            <button
                onClick={handleCreate}
                className="text-indigo-500 font-bold hover:underline flex items-center gap-1"
            >
                <Plus className="w-3 h-3" /> Create First
            </button>
            <SmsTemplateManager
                isOpen={isManagerOpen}
                onClose={() => setIsManagerOpen(false)}
                onSuccess={fetchTemplates}
            />
        </div>
    );

    return (
        <div className="flex gap-2 items-center">
            <div className="flex gap-2 overflow-x-auto pb-2 custom-scrollbar flex-1">
                {templates.map(t => (
                    <button
                        key={t.id}
                        onClick={() => onSelect(t.body)}
                        onContextMenu={(e) => handleEdit(e, t)}
                        className="flex-shrink-0 flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-200 rounded-xl hover:border-indigo-500 hover:shadow-sm transition-all text-xs font-semibold text-slate-600 group relative"
                        title="Right-click to edit"
                    >
                        <FileText className="w-3.5 h-3.5 text-slate-400 group-hover:text-indigo-500" />
                        {t.name}
                        <Badge variant="outline" className="text-[9px] px-1 py-0 h-4 bg-slate-50">{t.category}</Badge>
                        <button
                            onClick={(e) => handleEdit(e, t)}
                            className="absolute -top-1 -right-1 w-4 h-4 bg-slate-100 border border-slate-200 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white"
                        >
                            <Settings2 className="w-2.5 h-2.5 text-slate-500" />
                        </button>
                    </button>
                ))}
            </div>

            <button
                onClick={handleCreate}
                className="flex-shrink-0 w-8 h-8 rounded-xl border border-dashed border-slate-300 flex items-center justify-center text-slate-400 hover:border-indigo-500 hover:text-indigo-500 transition-all mb-2"
                title="Add Template"
            >
                <Plus className="w-4 h-4" />
            </button>

            <SmsTemplateManager
                isOpen={isManagerOpen}
                onClose={() => setIsManagerOpen(false)}
                template={selectedTemplate}
                onSuccess={fetchTemplates}
            />
        </div>
    );
}
