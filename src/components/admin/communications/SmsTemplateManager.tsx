"use client";

import { useState } from "react";
import { createSmsTemplate, updateSmsTemplate, deleteSmsTemplate } from "@/app/actions/communications";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Trash2, Loader2, Info } from "lucide-react";

interface SmsTemplateManagerProps {
    isOpen: boolean;
    onClose: () => void;
    template?: any; // If provided, we are editing
    onSuccess: () => void;
}

export default function SmsTemplateManager({ isOpen, onClose, template, onSuccess }: SmsTemplateManagerProps) {
    const [name, setName] = useState(template?.name || "");
    const [category, setCategory] = useState(template?.category || "GENERAL");
    const [body, setBody] = useState(template?.body || "");
    const [loading, setLoading] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const handleSave = async () => {
        if (!name || !body) {
            toast.error("Please fill in all required fields");
            return;
        }

        setLoading(true);
        try {
            const res = template
                ? await updateSmsTemplate(template.id, { name, body, category })
                : await createSmsTemplate({ name, body, category });

            if (res.success) {
                toast.success(template ? "Template updated" : "Template created");
                onSuccess();
                onClose();
            } else {
                toast.error("Failed to save template");
            }
        } catch (error) {
            toast.error("An error occurred");
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!template) return;
        setDeleting(true);
        try {
            const res = await deleteSmsTemplate(template.id);
            if (res.success) {
                toast.success("Template deleted");
                onSuccess();
                onClose();
            } else {
                toast.error("Failed to delete template");
            }
        } catch (error) {
            toast.error("An error occurred");
        } finally {
            setDeleting(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[500px] rounded-3xl">
                <DialogHeader>
                    <DialogTitle className="text-xl font-bold">
                        {template ? "Edit Template" : "New SMS Template"}
                    </DialogTitle>
                </DialogHeader>

                <div className="space-y-4 py-4">
                    <div className="grid gap-2">
                        <label className="text-sm font-bold text-slate-700">Template Name</label>
                        <Input
                            placeholder="e.g., Welcome New Members"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="rounded-xl"
                        />
                    </div>

                    <div className="grid gap-2">
                        <label className="text-sm font-bold text-slate-700">Category</label>
                        <Select value={category} onValueChange={setCategory}>
                            <SelectTrigger className="rounded-xl">
                                <SelectValue placeholder="Select category" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="GENERAL">General</SelectItem>
                                <SelectItem value="WELCOME">Welcome</SelectItem>
                                <SelectItem value="EVENT">Event Invitation</SelectItem>
                                <SelectItem value="FINANCIAL">Financial / Giving</SelectItem>
                                <SelectItem value="EMERGENCY">Emergency / Urgent</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="grid gap-2">
                        <label className="text-sm font-bold text-slate-700 flex justify-between">
                            Message Body
                            <span className="text-[10px] text-primary font-black">Tags: {"{{firstName}}"}, {"{{lastName}}"}, {"{{churchName}}"}</span>
                        </label>
                        <Textarea
                            placeholder="Type your message here..."
                            value={body}
                            onChange={(e) => setBody(e.target.value)}
                            className="h-32 rounded-xl resize-none"
                        />
                        <div className="flex items-center gap-1.5 p-2 bg-indigo-50 rounded-lg text-primary text-[10px] border border-indigo-100 italic">
                            <Info className="w-3 h-3" />
                            Placeholders will be automatically replaced with recipient data.
                        </div>
                    </div>
                </div>

                <DialogFooter className="flex justify-between items-center bg-slate-50 -mx-6 -mb-6 p-6 rounded-b-[2rem]">
                    {template && (
                        <Button
                            variant="ghost"
                            size="sm"
                            className="text-rose-500 hover:text-rose-600 hover:bg-rose-50 font-bold"
                            onClick={handleDelete}
                            disabled={deleting || loading}
                        >
                            {deleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4 mr-2" />}
                            Delete
                        </Button>
                    )}
                    <div className="flex gap-2 ml-auto">
                        <Button variant="outline" onClick={onClose} className="rounded-xl font-bold">Cancel</Button>
                        <Button
                            onClick={handleSave}
                            disabled={loading || deleting}
                            className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-xl px-8 shadow-lg shadow-indigo-200"
                        >
                            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : (template ? "Update" : "Create")}
                        </Button>
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
