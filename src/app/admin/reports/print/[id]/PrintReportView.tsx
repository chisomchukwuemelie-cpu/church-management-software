"use client";

import { format } from "date-fns";
import { Church, Printer, Share2, Copy, FileDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function PrintReportView({ report, currency = "USD" }: { report: any, currency?: string }) {
    const financials = report.financeBreakdown ? JSON.parse(report.financeBreakdown) : [];
    const totalGiving = financials.reduce((sum: number, item: any) => sum + (item.amount || 0), 0);
    const symbol = currency === "NGN" ? "₦" : "$";

    const handleShare = () => {
        const summary = `*Service Report - ${format(new Date(report.date), 'MMM d, yyyy')}*\n` +
            `Type: ${report.serviceType}\n` +
            `Attendance: ${report.totalAttendance} (M:${report.menCount} W:${report.womenCount} T:${report.teenagersCount || 0} C:${report.childrenCount})\n` +
            `First Timers: ${report.firstTimers}\n` +
            `Total Giving: ${symbol}${totalGiving.toLocaleString()}\n\n` +
            `View full report: ${window.location.href}`;
        const url = `https://wa.me/?text=${encodeURIComponent(summary)}`;
        window.open(url, '_blank');
    };

    const handleCopy = () => {
        navigator.clipboard.writeText(window.location.href);
        toast.success("Link copied to clipboard!");
    };

    const handleExportCSV = () => {
        // Headers
        const headers = ["Category", "Metric", "Value", "Notes"];
        const rows = [
            ["Service Details", "Date", format(new Date(report.date), "yyyy-MM-dd"), ""],
            ["Service Details", "Type", report.serviceType, ""],
            ["Service Details", "Preacher", report.preacher || "N/A", ""],
            ["Service Details", "Topic", report.topic || "N/A", ""],
            ["Attendance", "Men", report.menCount, ""],
            ["Attendance", "Women", report.womenCount, ""],
            ["Attendance", "Teenagers", report.teenagersCount || 0, ""],
            ["Attendance", "Children", report.childrenCount, ""],
            ["Attendance", "Total", report.totalAttendance, ""],
            ["Visitor Flow", "First Timers", report.firstTimers, ""],
            ["Visitor Flow", "Second Timers", report.secondTimers, ""],
            ["Visitor Flow", "New Converts", report.newConverts, ""],
            ...financials.map((f: any) => ["Finance", f.category, f.amount, ""]),
            ["Finance", "Total Giving", totalGiving, ""],
            ["Notes", "", "", report.notes?.replace(/\n/g, " ") || ""]
        ];

        const csvContent = [
            headers.join(","),
            ...rows.map(row => row.map((cell: string | number) => `"${cell}"`).join(","))
        ].join("\n");

        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", `Service_Report_${format(new Date(report.date), "yyyy-MM-dd")}.csv`);
        link.style.visibility = "hidden";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="bg-white min-h-screen text-black p-8 max-w-[210mm] mx-auto">
            {/* PRINT CONTROLS */}
            <div className="print:hidden mb-8 flex justify-end gap-2">
                <Button
                    variant="outline"
                    onClick={handleExportCSV}
                    className="border-blue-600 text-blue-600 hover:bg-blue-50"
                >
                    <FileDown className="mr-2 h-4 w-4" /> Export CSV
                </Button>
                <Button
                    variant="outline"
                    onClick={handleShare}
                    className="border-green-600 text-green-600 hover:bg-green-50"
                >
                    <Share2 className="mr-2 h-4 w-4" /> Share WhatsApp
                </Button>
                <Button variant="outline" onClick={handleCopy}>
                    <Copy className="mr-2 h-4 w-4" /> Copy Link
                </Button>
                <Button onClick={() => window.print()} className="bg-primary text-primary-foreground hover:bg-primary/90">
                    <Printer className="mr-2 h-4 w-4" /> Print / Save PDF
                </Button>
            </div>

            {/* HEADER */}
            <div className="text-center border-b-2 border-black pb-6 mb-6">
                <div className="flex justify-center mb-4">
                    <Church className="h-12 w-12" />
                </div>
                <h1 className="text-3xl font-bold uppercase tracking-wider">Service Report</h1>
                <p className="text-lg font-medium mt-2">{format(new Date(report.date), "EEEE, MMMM do, yyyy")}</p>
                <p className="text-sm uppercase tracking-widest mt-1">{report.serviceType.replace("_", " ")}</p>
            </div>

            {/* GRID LAYOUT */}
            <div className="grid grid-cols-2 gap-8">
                {/* LEFT COLUMN: SERVICE DETAILS */}
                <div className="space-y-6">
                    <section>
                        <h3 className="font-bold text-lg border-b border-black mb-2 uppercase">Service Details</h3>
                        <div className="grid grid-cols-3 gap-2 text-sm">
                            <div className="font-bold">Preacher:</div>
                            <div className="col-span-2">{report.preacher || "N/A"}</div>

                            <div className="font-bold">Topic:</div>
                            <div className="col-span-2">{report.topic || "N/A"}</div>

                            <div className="font-bold">Time:</div>
                            <div className="col-span-2">
                                {report.serviceStart ? format(new Date(report.serviceStart), "h:mm a") : "---"}
                                {" - "}
                                {report.serviceEnd ? format(new Date(report.serviceEnd), "h:mm a") : "---"}
                            </div>
                        </div>
                    </section>

                    <section>
                        <h3 className="font-bold text-lg border-b border-black mb-2 uppercase">Attendance</h3>
                        <div className="space-y-1 text-sm">
                            <div className="flex justify-between border-b border-dotted border-gray-400 py-1">
                                <span>Men</span>
                                <span className="font-bold">{report.menCount}</span>
                            </div>
                            <div className="flex justify-between border-b border-dotted border-gray-400 py-1">
                                <span>Women</span>
                                <span className="font-bold">{report.womenCount}</span>
                            </div>
                            <div className="flex justify-between border-b border-dotted border-gray-400 py-1">
                                <span>Children</span>
                                <span className="font-bold">{report.childrenCount}</span>
                            </div>
                            <div className="flex justify-between py-2 text-lg font-bold bg-gray-100 px-2 mt-2">
                                <span>TOTAL ATTENDANCE</span>
                                <span>{report.totalAttendance}</span>
                            </div>
                        </div>
                    </section>

                    <section>
                        <h3 className="font-bold text-lg border-b border-black mb-2 uppercase">Visitor Flow</h3>
                        <div className="space-y-1 text-sm">
                            <div className="flex justify-between border-b border-dotted border-gray-400 py-1">
                                <span>First Timers</span>
                                <span className="font-bold">{report.firstTimers}</span>
                            </div>
                            <div className="flex justify-between border-b border-dotted border-gray-400 py-1">
                                <span>Second Timers</span>
                                <span className="font-bold">{report.secondTimers}</span>
                            </div>
                            <div className="flex justify-between border-b border-dotted border-gray-400 py-1">
                                <span>New Converts</span>
                                <span className="font-bold">{report.newConverts}</span>
                            </div>
                        </div>
                    </section>
                </div>

                {/* RIGHT COLUMN: FINANCIALS & NOTES */}
                <div className="space-y-6">
                    <section>
                        <h3 className="font-bold text-lg border-b border-black mb-2 uppercase">Financial Breakdown</h3>
                        <div className="space-y-1 text-sm">
                            {financials.length === 0 ? (
                                <p className="italic text-gray-500">No financial records.</p>
                            ) : (
                                financials.map((item: any, i: number) => (
                                    <div key={i} className="flex justify-between border-b border-dotted border-gray-400 py-1">
                                        <span>{item.category || "Item"}</span>
                                        <span className="font-bold">{currency === "NGN" ? "₦" : "$"}{item.amount?.toLocaleString()}</span>
                                    </div>
                                ))
                            )}

                            <div className="flex justify-between py-2 text-lg font-bold bg-gray-100 px-2 mt-2">
                                <span>TOTAL GIVING</span>
                                <span>{currency === "NGN" ? "₦" : "$"}{totalGiving.toLocaleString()}</span>
                            </div>
                        </div>
                    </section>
                </div>
            </div>

            {/* FULL WIDTH NOTES */}
            {report.notes && (
                <section className="mt-8">
                    <h3 className="font-bold text-lg border-b border-black mb-2 uppercase">Notes & Observations</h3>
                    <div className="p-4 border border-gray-300 rounded-lg min-h-[100px] text-sm whitespace-pre-wrap">
                        {report.notes}
                    </div>
                </section>
            )}

            {/* FOOTER */}
            <div className="mt-12 pt-6 border-t font-bold text-center text-xs uppercase tracking-widest text-gray-500">
                Generated by Rhema Suite • {new Date().toLocaleDateString()}
            </div>
        </div>
    );
}
