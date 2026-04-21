"use client";

import { useState, useEffect } from "react";
import { getSmsTemplates, deleteSmsTemplate } from "@/app/actions/communications";
import { Plus, Search, FileText, Calendar, Wallet, Megaphone, Trash2, Edit2, Copy } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import SmsTemplateManager from "./SmsTemplateManager";
import { toast } from "sonner";

export default function TemplatesTab() {
    const [templates, setTemplates] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [selectedTemplate, setSelectedTemplate] = useState<any>(null);
    const [isManagerOpen, setIsManagerOpen] = useState(false);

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

    const filtered = templates.filter(t =>
        t.name.toLowerCase().includes(search.toLowerCase()) ||
        t.body.toLowerCase().includes(search.toLowerCase())
    );

    const getIcon = (cat: string) => {
        switch (cat) {
            case 'FINANCIAL': return <Wallet className="w-4 h-4 text-emerald-500" />;
            case 'EVENT': return <Calendar className="w-4 h-4 text-orange-500" />;
            case 'WELCOME': return <Megaphone className="w-4 h-4 text-blue-500" />;
            default: return <FileText className="w-4 h-4 text-slate-500" />;
        }
    };

    const handleCopy = (text: string) => {
        navigator.clipboard.writeText(text);
        toast.success("Template copied to clipboard");
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div className="relative w-96">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <Input
                        placeholder="Search templates..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="pl-10 bg-white border-slate-200"
                    />
                </div>
                <Button
                    onClick={() => { setSelectedTemplate(null); setIsManagerOpen(true); }}
                    className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold gap-2"
                >
                    <Plus className="w-4 h-4" /> New Template
                </Button>
            </div>

            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[1, 2, 3].map(i => <div key={i} className="h-48 bg-slate-100 rounded-xl animate-pulse" />)}
                </div>
            ) : filtered.length === 0 ? (
                <div className="text-center py-20 bg-slate-50 rounded-3xl border border-dashed border-slate-200">
                    <FileText className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                    <h3 className="text-lg font-bold text-slate-700">No Templates Found</h3>
                    <p className="text-slate-500">Create your first message template to get started.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {filtered.map(t => (
                        <Card key={t.id} className="group hover:border-indigo-200 hover:shadow-md transition-all">
                            <CardHeader className="pb-3">
                                <div className="flex justify-between items-start">
                                    <div className="flex items-center gap-2">
                                        <div className="p-2 bg-slate-50 rounded-lg group-hover:bg-white transition-colors">
                                            {getIcon(t.category)}
                                        </div>
                                        <div>
                                            <CardTitle className="text-sm font-bold text-foreground">{t.name}</CardTitle>
                                            <Badge variant="secondary" className="text-[10px] mt-1 h-5">{t.category}</Badge>
                                        </div>
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent className="pb-3">
                                <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 h-24 overflow-hidden relative">
                                    <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-wrap">{t.body}</p>
                                    <div className="absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-slate-50 to-transparent" />
                                </div>
                            </CardContent>
                            <CardFooter className="pt-0 flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-primary/80" onClick={() => handleCopy(t.body)}>
                                    <Copy className="w-4 h-4" />
                                </Button>
                                <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-primary/80" onClick={() => { setSelectedTemplate(t); setIsManagerOpen(true); }}>
                                    <Edit2 className="w-4 h-4" />
                                </Button>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            )}

            <SmsTemplateManager
                isOpen={isManagerOpen}
                onClose={() => setIsManagerOpen(false)}
                template={selectedTemplate}
                onSuccess={fetchTemplates}
            />
        </div>
    );
}
