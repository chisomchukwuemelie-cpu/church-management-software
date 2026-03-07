
"use client";

import { useEffect, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, TrendingUp, Users, DollarSign, Calendar, Printer, FileDown, Filter } from "lucide-react";
import Link from "next/link";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from "recharts";
import { getServiceReports, getAttendanceStats, getLatestServiceReport } from "@/app/actions/reports";
import { getFinancialSummary, getFinanceTrends } from "@/app/actions/finance";
import { ChartCard } from "@/components/ChartCard";
import { AttendanceImportModal } from "@/components/reports/AttendanceImportModal";
import RetentionFunnel from "@/components/admin/RetentionFunnel";
import DepartmentHealthWidget from "@/components/admin/DepartmentHealthWidget";
import FundPieChart from "@/components/admin/FundPieChart";
import DonorRetentionCard from "@/components/admin/DonorRetentionCard";
import { format } from "date-fns";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

export default function ReportsPage() {
    const [loading, setLoading] = useState(true);
    const [serviceData, setServiceData] = useState<any[]>([]);
    const [monthlyStats, setMonthlyStats] = useState<any>({ monthly: [], sundayVsMidweek: [], weeklyGrowth: 0, currentTotal: 0 });
    const [financeData, setFinanceData] = useState<any>(null);
    const [financeTrends, setFinanceTrends] = useState<any[]>([]);
    const [recentReports, setRecentReports] = useState<any[]>([]);
    const [latestReport, setLatestReport] = useState<any>(null); // New State
    const [currency, setCurrency] = useState("USD");

    // FILTERS
    const [viewMode, setViewMode] = useState<'year' | 'quarter' | 'all'>('year');
    const [serviceTypeFilter, setServiceTypeFilter] = useState<string>("all");

    async function loadData() {
        setLoading(true);
        try {
            // Fetch Settings
            const { getTenantSettings } = await import("@/app/actions/core");
            const settings = await getTenantSettings();
            if ((settings as any)?.currency) setCurrency((settings as any).currency);

            // Fetch Service Data (Filtered)
            const reports = await getServiceReports(serviceTypeFilter, viewMode);
            // Fetch Absolute Latest Report
            const latest = await getLatestServiceReport();
            setLatestReport(latest);

            // Transform for charts (reverse to show oldest to newest)
            const chartData = reports.map(r => ({
                date: format(new Date(r.date), "MMM d"),
                total: r.totalAttendance,
                men: r.menCount,
                women: r.womenCount,
                teenagers: (r as any).teenagersCount || 0,
                children: r.childrenCount,
                visitors: r.firstTimers + r.secondTimers
            })).reverse();

            setServiceData(chartData);
            setRecentReports(reports); // Show all loaded reports (capped by backend at 100)

            // Fetch Monthly & Growth Stats (Filtered)
            const stats = await getAttendanceStats(viewMode, serviceTypeFilter);
            setMonthlyStats(stats);

            // Fetch Finance Data
            const summary = await getFinancialSummary("MONTHLY");
            const trends = await getFinanceTrends("6_MONTHS");
            setFinanceData(summary);
            setFinanceTrends(trends);

        } catch (error) {
            console.error("Failed to load reports data", error);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadData();
    }, [viewMode, serviceTypeFilter]);

    if (loading) {
        return <div className="p-8 text-center">Loading analytics...</div>;
    }

    return (
        <div className="p-6 space-y-6 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Analytics & Reports</h1>
                    <p className="text-muted-foreground">Comprehensive insights into church growth and finances.</p>
                </div>
                <div className="flex gap-2">
                    <AttendanceImportModal />
                    <Link href="/admin/reports/service/new">
                        <Button>
                            <Plus className="mr-2 h-4 w-4" /> New Service Report
                        </Button>
                    </Link>
                    <Link href="/admin/finance">
                        <Button variant="outline">
                            <DollarSign className="mr-2 h-4 w-4" /> Manage Finances
                        </Button>
                    </Link>
                </div>
            </div>

            {/* FILTERS */}
            <div className="flex flex-col md:flex-row gap-4 mb-6">
                <div className="w-full md:w-[200px]">
                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1 block">Time Period</label>
                    <Select value={viewMode} onValueChange={(v: any) => setViewMode(v)}>
                        <SelectTrigger>
                            <SelectValue placeholder="Select Period" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="quarter">Last 3 Months (Quarterly)</SelectItem>
                            <SelectItem value="year">Last 12 Months (Yearly)</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                <div className="w-full md:w-[200px]">
                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1 block">Service Type</label>
                    <Select value={serviceTypeFilter} onValueChange={(v) => setServiceTypeFilter(v)}>
                        <SelectTrigger>
                            <SelectValue placeholder="Select Type" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Services</SelectItem>
                            <SelectItem value="SUNDAY_SERVICE">Sunday Service Only</SelectItem>
                            <SelectItem value="MIDWEEK_SERVICE">Midweek Service Only</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>

            <Tabs defaultValue="services" className="space-y-6">
                <TabsList>
                    <TabsTrigger value="services">Service Reports</TabsTrigger>
                    <TabsTrigger value="finance">Financial Reports</TabsTrigger>
                </TabsList>

                {/* SERVICE REPORTS TAB */}
                <TabsContent value="services" className="space-y-6">
                    {/* KPI CARDS */}
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Avg. Attendance</CardTitle>
                                <Users className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">
                                    {Math.round(serviceData.reduce((acc, curr) => acc + curr.total, 0) / (serviceData.length || 1))}
                                </div>
                                <p className="text-xs text-muted-foreground">Last 12 services</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Visitor Flow</CardTitle>
                                <TrendingUp className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">
                                    {serviceData.reduce((acc, curr) => acc + curr.visitors, 0)}
                                </div>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Weekly Growth</CardTitle>
                                <TrendingUp className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className={`text-2xl font-bold ${monthlyStats.weeklyGrowth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                    {monthlyStats.weeklyGrowth > 0 ? '+' : ''}{monthlyStats.weeklyGrowth.toFixed(1)}%
                                </div>
                                <p className="text-xs text-muted-foreground">vs Last Service</p>
                            </CardContent>
                        </Card>
                    </div>

                    {/* CHARTS */}
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                        <ChartCard title="Attendance Trends" className="col-span-4">
                            <div className="h-[300px] w-full mt-4">
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={serviceData}>
                                        <defs>
                                            <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8} />
                                                <stop offset="95%" stopColor="#8884d8" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <XAxis dataKey="date" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                                        <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}`} />
                                        <Tooltip />
                                        <Area type="monotone" dataKey="total" stroke="#8884d8" fillOpacity={1} fill="url(#colorTotal)" />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        </ChartCard>

                        <ChartCard title="Demographics Breakdown" className="col-span-3">
                            <div className="h-[300px] w-full mt-4">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={serviceData}>
                                        <XAxis dataKey="date" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                                        <Tooltip cursor={{ fill: 'transparent' }} />
                                        <Legend />
                                        <Bar dataKey="men" stackId="a" fill="#3b82f6" />
                                        <Bar dataKey="women" stackId="a" fill="#ec4899" />
                                        <Bar dataKey="teenagers" stackId="a" fill="#8b5cf6" />
                                        <Bar dataKey="children" stackId="a" fill="#f59e0b" />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </ChartCard>
                    </div>

                    {/* MONTHLY GROWTH & COMPARISON CHARTS */}
                    <div className="grid gap-4 md:grid-cols-2">
                        <ChartCard title="Monthly Growth (Average Attendance)" className="col-span-1">
                            <div className="h-[300px] w-full mt-4">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={monthlyStats.monthly}>
                                        <XAxis dataKey="month" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                                        <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                                        <Tooltip cursor={{ fill: 'transparent' }} />
                                        <Legend />
                                        <Bar dataKey="avgTotal" name="Avg. Attendance" fill="#8884d8" radius={[4, 4, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </ChartCard>

                        <ChartCard title="Sunday vs Midweek Comparison" className="col-span-1">
                            <div className="h-[300px] w-full mt-4">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={monthlyStats.sundayVsMidweek}>
                                        <XAxis dataKey="month" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                                        <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                                        <Tooltip cursor={{ fill: 'transparent' }} />
                                        <Legend />
                                        <Bar dataKey="sunday" name="Sunday Service" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                                        <Bar dataKey="midweek" name="Midweek Service" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </ChartCard>
                    </div>

                    {/* RECENT REPORTS LIST */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Recent Service Reports ({viewMode === 'all' ? "All History" : viewMode === 'quarter' ? "Last 3 Months" : "Last 12 Months"})</CardTitle>
                            <CardDescription>View and manage recent service reports.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {latestReport && !recentReports.find(r => r.id === latestReport.id) && (
                                <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-4 mb-4 flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="h-8 w-8 rounded-full bg-amber-100 dark:bg-amber-800 flex items-center justify-center text-amber-600 dark:text-amber-400">
                                            <Filter className="h-4 w-4" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-semibold text-amber-900 dark:text-amber-200">
                                                Your most recent report is hidden by filters
                                            </p>
                                            <p className="text-xs text-amber-700 dark:text-amber-400">
                                                {format(new Date(latestReport.date), "PPP")} • {latestReport.serviceType.replace("_", " ").toLowerCase()}
                                            </p>
                                        </div>
                                    </div>
                                    <Button size="sm" variant="outline" onClick={() => { setViewMode('all'); setServiceTypeFilter('all'); }}>
                                        Clear Filters
                                    </Button>
                                </div>
                            )}

                            <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
                                {recentReports.length === 0 ? (
                                    <p className="text-center text-muted-foreground py-8">No reports found.</p>
                                ) : (
                                    recentReports.map((report: any) => (
                                        <div key={report.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-slate-50 transition-colors">
                                            <div>
                                                <p className="font-bold">{format(new Date(report.date), "EEE, MMM d, yyyy")}</p>
                                                <p className="text-sm text-muted-foreground capitalize">{report.serviceType.replace("_", " ").toLowerCase()} • {report.totalAttendance} Attended</p>
                                            </div>
                                            <div className="flex gap-2">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => {
                                                        const headers = ["Category", "Metric", "Value", "Notes"];
                                                        const financials = report.financeBreakdown ? JSON.parse(report.financeBreakdown) : [];
                                                        const totalGiving = financials.reduce((sum: number, item: any) => sum + (item.amount || 0), 0);

                                                        const rows = [
                                                            ["Service Details", "Date", format(new Date(report.date), "yyyy-MM-dd"), ""],
                                                            ["Service Details", "Type", report.serviceType, ""],
                                                            ["Service Details", "Preacher", report.preacher || "N/A", ""],
                                                            ["Service Details", "Topic", report.topic || "N/A", ""],
                                                            ["Attendance", "Men", report.menCount, ""],
                                                            ["Attendance", "Women", report.womenCount, ""],
                                                            ["Attendance", "Teenagers", (report as any).teenagersCount || 0, ""],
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
                                                    }}
                                                >
                                                    <FileDown className="mr-2 h-4 w-4" /> Export CSV
                                                </Button>
                                                <Link href={`/admin/reports/print/${report.id}`}>
                                                    <Button variant="outline" size="sm">
                                                        <Printer className="mr-2 h-4 w-4" /> View / Print
                                                    </Button>
                                                </Link>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* FINANCE REPORTS TAB */}
                <TabsContent value="finance" className="space-y-6">
                    {/* FINANCE KPIS */}
                    {financeData && (
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">Total Income</CardTitle>
                                    <DollarSign className="h-4 w-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold text-green-600">
                                        {currency === "NGN" ? "₦" : "$"}{financeData.totalIncome.toLocaleString()}
                                    </div>
                                    <p className="text-xs text-muted-foreground">This Month</p>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">Total Expense</CardTitle>
                                    <TrendingUp className="h-4 w-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold text-red-600">
                                        {currency === "NGN" ? "₦" : "$"}{financeData.totalExpense.toLocaleString()}
                                    </div>
                                    <p className="text-xs text-muted-foreground">This Month</p>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">Net Cashflow</CardTitle>
                                    <DollarSign className="h-4 w-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className={`text-2xl font-bold ${financeData.netCashFlow >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                        {currency === "NGN" ? "₦" : "$"}{financeData.netCashFlow.toLocaleString()}
                                    </div>
                                    <p className="text-xs text-muted-foreground">This Month</p>
                                </CardContent>
                            </Card>
                        </div>
                    )}

                    {/* FINANCE CHARTS */}
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        <div className="col-span-2">
                            <ChartCard title="Income vs Expense (6 Months)" className="h-full">
                                <div className="h-[300px] w-full mt-4">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={financeTrends}>
                                            <XAxis dataKey="month" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                                            <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${currency === "NGN" ? "₦" : "$"}${value}`} />
                                            <Tooltip cursor={{ fill: 'transparent' }} />
                                            <Legend />
                                            <Bar dataKey="income" name="Income" fill="#22c55e" radius={[4, 4, 0, 0]} />
                                            <Bar dataKey="expense" name="Expense" fill="#ef4444" radius={[4, 4, 0, 0]} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </ChartCard>
                        </div>
                        <div className="col-span-1">
                            <FundPieChart />
                        </div>
                    </div>

                    {/* DONOR RETENTION ROW */}
                    <div className="grid gap-4 md:grid-cols-3">
                        <div className="col-span-1 md:col-span-1">
                            <DonorRetentionCard />
                        </div>
                        {/* Placeholder for future widgets like Giving Consistency */}
                    </div>
                </TabsContent>
            </Tabs>
        </div>
    );
}
