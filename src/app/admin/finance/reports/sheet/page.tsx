"use client";

import { useState, useEffect } from "react";
import { getAdvancedFinancialReport, setFinancialGoal } from "@/app/actions/finance";
import { getTenantSettings } from "@/app/actions/core";
import { format, subMonths } from "date-fns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Printer, ArrowLeft, Save, Loader2, FileDown } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";

export default function FinancialReportSheetPage() {
    const [month, setMonth] = useState(format(new Date(), "MM-yyyy")); // Default to current month
    const [report, setReport] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [currency, setCurrency] = useState("USD");

    // Goal Setting State
    const [isGoalOpen, setIsGoalOpen] = useState(false);
    const [targetAmount, setTargetAmount] = useState("");
    const [savingGoal, setSavingGoal] = useState(false);

    async function loadReport() {
        setLoading(true);
        try {
            const [data, settings] = await Promise.all([
                getAdvancedFinancialReport(month),
                getTenantSettings()
            ]);

            setReport(data);
            setTargetAmount(data.expectedIncome.toString());
            if ((settings as any)?.currency) setCurrency((settings as any).currency);
        } catch (error) {
            console.error(error);
            toast.error("Failed to load report");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadReport();
    }, [month]);

    const handleSaveGoal = async () => {
        setSavingGoal(true);
        try {
            const res = await setFinancialGoal(month, parseFloat(targetAmount) || 0);
            if (res.success) {
                toast.success("Financial goal updated");
                setIsGoalOpen(false);
                loadReport();
            } else {
                toast.error("Failed to update goal");
            }
        } catch (e) {
            toast.error("An error occurred");
        } finally {
            setSavingGoal(false);
        }
    };

    const handleExportCSV = () => {
        if (!report) return;

        const headers = ["Category", "Type", "Amount", "Percentage"];
        const rows = [
            ["Summary", "Expected Income", report.expectedIncome, ""],
            ["Summary", "Actual Income", report.actualIncome, ""],
            ["Summary", "Total Expense", report.totalExpense, ""],
            ["Summary", "Net Cash Flow", report.netCashFlow, ""],
            ...Object.entries(report.incomeBreakdown || {}).map(([type, amount]: [string, any]) =>
                ["Income", type, amount, `${((amount / (report.actualIncome || 1)) * 100).toFixed(1)}%`]
            ),
            ...Object.entries(report.expenseBreakdown || {}).map(([type, amount]: [string, any]) =>
                ["Expense", type, amount, `${((amount / (report.totalExpense || 1)) * 100).toFixed(1)}%`]
            )
        ];

        const csvContent = [
            headers.join(","),
            ...rows.map(row => row.map(cell => `"${cell}"`).join(","))
        ].join("\n");

        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", `Financial_Report_${month}.csv`);
        link.style.visibility = "hidden";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    if (loading && !report) {
        return <div className="p-8 flex justify-center"><Loader2 className="animate-spin" /></div>;
    }

    const symbol = currency === "NGN" ? "₦" : "$";

    return (
        <div className="min-h-screen bg-white text-black p-8 max-w-[210mm] mx-auto space-y-8">
            {/* NO PRINT CONTROLS */}
            <div className="print:hidden mb-8 flex items-center justify-between">
                <Link href="/admin/finance">
                    <Button variant="ghost"><ArrowLeft className="mr-2 h-4 w-4" /> Back to Finance</Button>
                </Link>
                <div className="flex gap-2">
                    <div className="flex items-center gap-2 border rounded-md px-3 bg-slate-50">
                        <span className="text-sm font-bold text-slate-500">Period:</span>
                        <select
                            value={month}
                            onChange={(e) => setMonth(e.target.value)}
                            className="bg-transparent py-2 outline-none font-bold text-sm"
                        >
                            {Array.from({ length: 12 }).map((_, i) => {
                                const d = subMonths(new Date(), i);
                                const v = format(d, "MM-yyyy");
                                return <option key={v} value={v}>{format(d, "MMMM yyyy")}</option>
                            })}
                        </select>
                    </div>

                    <Button variant="outline" onClick={handleExportCSV}>
                        <FileDown className="mr-2 h-4 w-4" /> Export CSV
                    </Button>

                    <Dialog open={isGoalOpen} onOpenChange={setIsGoalOpen}>
                        <DialogTrigger asChild>
                            <Button variant="outline">Set Goal</Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Set Financial Goal for {month}</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-bold">Expected Income ({symbol})</label>
                                    <Input
                                        type="number"
                                        value={targetAmount}
                                        onChange={(e) => setTargetAmount(e.target.value)}
                                        placeholder="0.00"
                                    />
                                </div>
                                <Button onClick={handleSaveGoal} disabled={savingGoal} className="w-full">
                                    {savingGoal ? <Loader2 className="animate-spin mr-2" /> : <Save className="mr-2 h-4 w-4" />}
                                    Save Goal
                                </Button>
                            </div>
                        </DialogContent>
                    </Dialog>

                    <Button onClick={() => window.print()} className="bg-primary text-primary-foreground hover:bg-primary/90">
                        <Printer className="mr-2 h-4 w-4" /> Print Report
                    </Button>
                </div>
            </div>

            {/* REPORT HEADER */}
            <div className="text-center border-b-2 border-black pb-6">
                <h1 className="text-3xl font-bold uppercase tracking-wider">Financial Report Sheet</h1>
                <p className="text-xl font-medium mt-2">{format(new Date(parseInt(month.split('-')[1]), parseInt(month.split('-')[0]) - 1), "MMMM yyyy")}</p>
            </div>

            {/* EXECUTIVE SUMMARY */}
            <div className="grid grid-cols-3 gap-4 text-center">
                <div className="border p-4 rounded-lg bg-gray-50">
                    <p className="text-xs uppercase text-gray-500 font-bold mb-1">Expected Income</p>
                    <p className="text-2xl font-bold text-slate-700">{symbol}{report?.expectedIncome.toLocaleString()}</p>
                </div>
                <div className="border p-4 rounded-lg bg-gray-50">
                    <p className="text-xs uppercase text-gray-500 font-bold mb-1">Actual Income</p>
                    <p className="text-2xl font-bold text-emerald-600">{symbol}{report?.actualIncome.toLocaleString()}</p>
                </div>
                <div className="border p-4 rounded-lg bg-gray-50">
                    <p className="text-xs uppercase text-gray-500 font-bold mb-1">Variance</p>
                    <p className={`text-2xl font-bold ${report?.incomeVariance >= 0 ? "text-emerald-600" : "text-red-500"}`}>
                        {report?.incomeVariance >= 0 ? "+" : ""}{report?.incomeVariance.toLocaleString()}
                    </p>
                </div>
            </div>

            {/* INCOME BREAKDOWN */}
            <section>
                <div className="flex justify-between items-end border-b-2 border-black mb-4 pb-1">
                    <h3 className="font-bold text-lg uppercase">Income Breakdown</h3>
                    <p className="text-sm font-bold">Total: {symbol}{report?.actualIncome.toLocaleString()}</p>
                </div>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Source</TableHead>
                            <TableHead className="text-right">Amount</TableHead>
                            <TableHead className="text-right">% of Total</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {Object.entries(report?.incomeBreakdown || {}).map(([type, amount]: [string, any]) => (
                            <TableRow key={type}>
                                <TableCell className="font-medium">{type}</TableCell>
                                <TableCell className="text-right">{symbol}{amount.toLocaleString()}</TableCell>
                                <TableCell className="text-right text-gray-500">
                                    {((amount / (report?.actualIncome || 1)) * 100).toFixed(1)}%
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </section>

            {/* EXPENSE BREAKDOWN */}
            <section>
                <div className="flex justify-between items-end border-b-2 border-black mb-4 pb-1">
                    <h3 className="font-bold text-lg uppercase">Expense Breakdown</h3>
                    <p className="text-sm font-bold">Total: {symbol}{report?.totalExpense.toLocaleString()}</p>
                </div>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Category</TableHead>
                            <TableHead className="text-right">Amount</TableHead>
                            <TableHead className="text-right">% of Total</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {Object.entries(report?.expenseBreakdown || {}).map(([type, amount]: [string, any]) => (
                            <TableRow key={type}>
                                <TableCell className="font-medium">{type}</TableCell>
                                <TableCell className="text-right">{symbol}{amount.toLocaleString()}</TableCell>
                                <TableCell className="text-right text-gray-500">
                                    {((amount / (report?.totalExpense || 1)) * 100).toFixed(1)}%
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </section>

            {/* NET POSITION */}
            <section className="mt-8 bg-gray-100 p-6 rounded-lg border border-gray-300">
                <div className="flex justify-between items-center">
                    <div>
                        <h3 className="font-bold text-xl uppercase">Net Cash Position</h3>
                        <p className="text-sm text-gray-600">Available cash flow for this period</p>
                    </div>
                    <div className="text-right">
                        <p className={`text-4xl font-black ${report?.netCashFlow >= 0 ? "text-emerald-700" : "text-red-600"}`}>
                            {symbol}{report?.netCashFlow.toLocaleString()}
                        </p>
                    </div>
                </div>
            </section>

            {/* FOOTER */}
            <div className="mt-12 pt-6 border-t font-bold text-center text-xs uppercase tracking-widest text-gray-500 print:fixed print:bottom-0 print:left-0 print:w-full">
                Generated by Rhema Suite • {new Date().toLocaleDateString()}
            </div>
        </div>
    );
}
