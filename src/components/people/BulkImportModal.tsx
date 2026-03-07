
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
import { Upload, FileSpreadsheet, Download, AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { importPeople } from "@/app/actions/people";
import { toast } from "sonner";

export function BulkImportModal() {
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
                    // Map headers to schema fields
                    if (header.includes("first")) obj.firstName = values[i];
                    else if (header.includes("last")) obj.lastName = values[i];
                    else if (header.includes("email")) obj.email = values[i];
                    else if (header.includes("phone")) obj.phone = values[i];
                    else if (header.includes("gender")) obj.gender = values[i];
                });
                return obj;
            });
            setPreview(data.slice(0, 5)); // Show first 5 rows
        };
        reader.readAsText(file);
    };

    const handleImport = async () => {
        if (!file || preview.length === 0) return;

        setIsUploading(true);
        try {
            // Re-read and parse all data
            const reader = new FileReader();
            reader.onload = async (e) => {
                const text = e.target?.result as string;
                const lines = text.split("\n").filter(line => line.trim() !== "");
                const headers = lines[0].split(",").map(h => h.trim().toLowerCase());

                const allData = lines.slice(1).map(line => {
                    const values = line.split(",").map(v => v.trim());
                    const obj: any = {};
                    headers.forEach((header, i) => {
                        if (header.includes("first")) obj.firstName = values[i];
                        else if (header.includes("last")) obj.lastName = values[i];
                        else if (header.includes("email")) obj.email = values[i];
                        else if (header.includes("phone")) obj.phone = values[i];
                        else if (header.includes("gender")) obj.gender = values[i];
                    });
                    return obj;
                }).filter(p => p.firstName && p.lastName);

                const result = await importPeople(allData);
                if (result.success) {
                    toast.success(`Successfully imported ${result.count} members!`);
                    setIsOpen(false);
                    setFile(null);
                    setPreview([]);
                } else {
                    toast.error(result.error || "Failed to import members");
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
        const headers = "FirstName,LastName,Email,Phone,Gender\n";
        const sample = "First Name,Last Name,email@ministry.org,+123456789,Male\nFirst Name,Last Name,email@address.com,+987654321,Female";
        const blob = new Blob([headers + sample], { type: "text/csv" });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "church_members_template.csv";
        a.click();
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" className="flex items-center gap-2">
                    <Upload className="h-4 w-4" />
                    Bulk Import
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle>Bulk Member Import</DialogTitle>
                    <DialogDescription>
                        Upload a CSV file to add multiple members to your church records at once.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-6 py-4">
                    {/* Explanation Section */}
                    <div className="bg-indigo-50 border border-indigo-100 rounded-lg p-4 space-y-2">
                        <div className="flex items-center gap-2 text-indigo-700 font-semibold text-sm">
                            <AlertCircle className="h-4 w-4" />
                            What is a CSV file?
                        </div>
                        <p className="text-xs text-indigo-600 leading-relaxed">
                            A CSV (Comma-Separated Values) is a simple text file that looks like an Excel list.
                            Each line is one person, and their details are separated by commas.
                        </p>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={downloadTemplate}
                            className="text-indigo-700 hover:text-indigo-800 hover:bg-indigo-100 p-0 h-auto font-bold flex items-center gap-1"
                        >
                            <Download className="h-3 w-3" />
                            Download Template
                        </Button>
                    </div>

                    {/* Upload Section */}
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
                                {file ? file.name : "Click or drag CSV file to upload"}
                            </p>
                            <p className="text-xs text-muted-foreground">Only .csv files are supported</p>
                        </div>
                    </div>

                    {/* Preview Section */}
                    {preview.length > 0 && (
                        <div className="space-y-2">
                            <p className="text-xs font-bold uppercase text-muted-foreground tracking-wider">Preview (First 5 rows)</p>
                            <div className="border rounded-lg overflow-hidden text-xs">
                                <table className="w-full">
                                    <thead className="bg-muted text-muted-foreground">
                                        <tr>
                                            <th className="px-3 py-2 text-left">Name</th>
                                            <th className="px-3 py-2 text-left">Phone</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y">
                                        {preview.map((p, i) => (
                                            <tr key={i}>
                                                <td className="px-3 py-2">{p.firstName} {p.lastName}</td>
                                                <td className="px-3 py-2">{p.phone}</td>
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
                            className="min-w-[100px]"
                        >
                            {isUploading ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                                "Start Import"
                            )}
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
