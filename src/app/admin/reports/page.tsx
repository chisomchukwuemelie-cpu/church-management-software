
"use client";

import { useEffect, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, TrendingUp, Users, DollarSign, Calendar } from "lucide-react";
import Link from "next/link";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from "recharts";
import { getServiceReports, getAttendanceStats } from "@/app/actions/reports";
import { getFinancialSummary, getFinanceTrends } from "@/app/actions/finance";
import { ChartCard } from "@/components/ChartCard";
import { AttendanceImportModal } from "@/components/reports/AttendanceImportModal";
import RetentionFunnel from "@/components/admin/RetentionFunnel";
import DepartmentHealthWidget from "@/components/admin/DepartmentHealthWidget";
import FundPieChart from "@/components/admin/FundPieChart";
import DonorRetentionCard from "@/components/admin/DonorRetentionCard";
import { format } from "date-fns";

export default function ReportsPage() {
    const [loading, setLoading] = useState(true);
    const [serviceData, setServiceData] = useState<any[]>([]);
    const [monthlyStats, setMonthlyStats] = useState<any>({ monthly: [], weeklyGrowth: 0, currentTotal: 0 });
    const [financeData, setFinanceData] = useState<any>(null);
    const [financeTrends, setFinanceTrends] = useState<any[]>([]);

    useEffect(() => {
        async function loadData() {
            try {
                // Fetch Service Data
                const reports = await getServiceReports();
                // Transform for charts (reverse to show oldest to newest)
                const chartData = reports.map(r => ({
                    date: format(new Date(r.date), "MMM d"),
                    total: r.totalAttendance,
                    men: r.menCount,
                    women: r.womenCount,
                    children: r.childrenCount,
                    visitors: r.firstTimers + r.secondTimers
                })).reverse();
                setServiceData(chartData);

                // Fetch Monthly & Growth Stats
                const stats = await getAttendanceStats();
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
        loadData();
    }, []);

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
                                        <Bar dataKey="children" stackId="a" fill="#f59e0b" />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </ChartCard>
                    </div>

                    {/* MONTHLY GROWTH CHART */}
                    <div className="grid gap-4 md:grid-cols-1">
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
                    </div>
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
                                        ${financeData.totalIncome.toLocaleString()}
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
                                        ${financeData.totalExpense.toLocaleString()}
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
                                        ${financeData.netCashFlow.toLocaleString()}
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
                                            <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}`} />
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
