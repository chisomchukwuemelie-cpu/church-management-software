
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Upload, FileSpreadsheet, Download, AlertCircle, Loader2, CheckSquare } from "lucide-react";
import { importAttendance } from "@/app/actions/reports";
import { toast } from "sonner";

export function AttendanceImportModal() {
    const [isOpen, setIsOpen] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [file, setFile] = useState<File | null>(null);
    const [preview, setPreview] = useState<any[]>([]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile) {
            setFile(selectedFile);
            parseCSV(selectedFile);
        }
    };

    const parseCSV = (file: File) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            const text = e.target?.result as string;
            const lines = text.split("\n").filter(line => line.trim() !== "");
            const headers = lines[0].split(",").map(h => h.trim().toLowerCase());

            const data = lines.slice(1).map(line => {
                const values = line.split(",").map(v => v.trim());
                const obj: any = {};
                headers.forEach((header, i) => {
                    if (header.includes("name")) obj.name = values[i];
                    else if (header.includes("date")) obj.date = values[i];
                });
                return obj;
            });
            setPreview(data.slice(0, 5));
        };
        reader.readAsText(file);
    };

    const handleImport = async () => {
        if (!file || preview.length === 0) return;

        setIsUploading(true);
        try {
            const reader = new FileReader();
            reader.onload = async (e) => {
                const text = e.target?.result as string;
                const lines = text.split("\n").filter(line => line.trim() !== "");
                const headers = lines[0].split(",").map(h => h.trim().toLowerCase());

                const allData = lines.slice(1).map(line => {
                    const values = line.split(",").map(v => v.trim());
                    const obj: any = {};
                    headers.forEach((header, i) => {
                        if (header.includes("name")) obj.name = values[i];
                        else if (header.includes("date")) obj.date = values[i];
                    });
                    return obj;
                }).filter(p => p.name && p.date);

                const result = await importAttendance(allData);
                if (result.success) {
                    toast.success(`Successfully matched and marked ${result.count} attendance records!`);
                    setIsOpen(false);
                    setFile(null);
                    setPreview([]);
                } else {
                    toast.error(result.error || "Failed to import attendance");
                }
                setIsUploading(false);
            };
            reader.readAsText(file);
        } catch (error) {
            toast.error("An unexpected error occurred");
            setIsUploading(false);
        }
    };

    const downloadTemplate = () => {
        const headers = "Name,Date\n";
        const sample = "Full Name,2024-01-05\nFull Name,2024-01-05\nFull Name,2024-01-12";
        const blob = new Blob([headers + sample], { type: "text/csv" });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "attendance_template.csv";
        a.click();
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" className="flex items-center gap-2 border-indigo-200 hover:bg-indigo-50">
                    <CheckSquare className="h-4 w-4 text-primary" />
                    Mark Attendance (CSV)
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle>Historical Attendance Import</DialogTitle>
                    <DialogDescription>
                        Upload a list of names and dates. We will automatically find the members and mark them present for those days.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-6 py-4">
                    <div className="bg-slate-50 border rounded-lg p-4 space-y-2">
                        <p className="text-xs text-slate-600 leading-relaxed">
                            <strong>How it works:</strong> We match the names in your file to your existing member directory.
                            If a name matches, we record them as present for that date and update your growth charts.
                        </p>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={downloadTemplate}
                            className="text-primary p-0 h-auto font-bold flex items-center gap-1"
                        >
                            <Download className="h-3 w-3" />
                            Download Template
                        </Button>
                    </div>

                    <div className="border-2 border-dashed border-muted-foreground/25 rounded-xl p-8 text-center hover:bg-muted/50 transition-colors relative">
                        <input
                            type="file"
                            accept=".csv"
                            onChange={handleFileChange}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        />
                        <div className="flex flex-col items-center gap-2">
                            <FileSpreadsheet className="h-10 w-10 text-muted-foreground" />
                            <p className="text-sm font-medium">
                                {file ? file.name : "Choose attendance list (.csv)"}
                            </p>
                        </div>
                    </div>

                    {preview.length > 0 && (
                        <div className="space-y-2">
                            <p className="text-xs font-bold uppercase text-muted-foreground tracking-wider">Preview</p>
                            <div className="border rounded-lg overflow-hidden text-xs">
                                <table className="w-full">
                                    <thead className="bg-muted text-muted-foreground">
                                        <tr>
                                            <th className="px-3 py-2 text-left">Name</th>
                                            <th className="px-3 py-2 text-left">Date</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y">
                                        {preview.map((p, i) => (
                                            <tr key={i}>
                                                <td className="px-3 py-2">{p.name}</td>
                                                <td className="px-3 py-2">{p.date}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    <div className="flex justify-end gap-3">
                        <Button variant="ghost" onClick={() => setIsOpen(false)}>Cancel</Button>
                        <Button
                            disabled={!file || isUploading}
                            onClick={handleImport}
                            className="bg-primary hover:bg-primary/90 text-primary-foreground"
                        >
                            {isUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Process List"}
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}

