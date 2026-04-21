
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createServiceReport } from "@/app/actions/reports";
import { getTenantSettings } from "@/app/actions/core";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Loader2, Save, Trash2, Plus } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

export default function NewServiceReportPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [currency, setCurrency] = useState("USD");

    useEffect(() => {
        async function loadSettings() {
            const settings = await getTenantSettings();
            if ((settings as any)?.currency) setCurrency((settings as any).currency);
        }
        loadSettings();
    }, []);

    // Form State
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [serviceType, setServiceType] = useState("SUNDAY_SERVICE");
    const [menCount, setMenCount] = useState(0);
    const [womenCount, setWomenCount] = useState(0);
    const [teenagersCount, setTeenagersCount] = useState(0);
    const [childrenCount, setChildrenCount] = useState(0);

    // Visitor Flow
    const [firstTimers, setFirstTimers] = useState(0);
    const [secondTimers, setSecondTimers] = useState(0);
    const [newConverts, setNewConverts] = useState(0);

    const [notes, setNotes] = useState("");
    const [preacher, setPreacher] = useState("");
    const [topic, setTopic] = useState("");
    const [serviceStart, setServiceStart] = useState("09:00");
    const [serviceEnd, setServiceEnd] = useState("12:00");
    const [financeBreakdown, setFinanceBreakdown] = useState<{ category: string; amount: number }[]>([
        { category: "Offering", amount: 0 },
        { category: "Tithe", amount: 0 }
    ]);

    const totalAttendance = menCount + womenCount + teenagersCount + childrenCount;

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setLoading(true);

        try {
            const res = await createServiceReport({
                date: new Date(date),
                serviceType,
                menCount,
                womenCount,
                teenagersCount,
                childrenCount,
                firstTimers,
                secondTimers,
                newConverts,
                notes,
                preacher,
                topic,
                serviceStart,
                serviceEnd,
                financeBreakdown
            });

            if (res.success) {
                toast.success("Service report created successfully");
                router.push("/admin/reports");
            } else {
                toast.error(res.error || "Failed to create report");
            }
        } catch (error) {
            toast.error("Something went wrong");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="max-w-3xl mx-auto p-6 space-y-6">
            <div className="flex items-center gap-4 mb-6">
                <Link href="/admin/reports" className="p-2 hover:bg-muted rounded-full transition-colors">
                    <ArrowLeft size={20} />
                </Link>
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">New Service Report</h1>
                    <p className="text-muted-foreground">Record attendance and visitor statistics for a service.</p>
                </div>
            </div>

            <form onSubmit={handleSubmit}>
                <div className="grid gap-6">
                    {/* SERVICE DETAILS */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Service Details</CardTitle>
                            <CardDescription>Basic information about the service.</CardDescription>
                        </CardHeader>
                        <CardContent className="grid md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="date">Date</Label>
                                <Input
                                    id="date"
                                    type="date"
                                    value={date}
                                    onChange={(e) => setDate(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="type">Service Type</Label>
                                <Select value={serviceType} onValueChange={setServiceType}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="SUNDAY_SERVICE">Sunday Service</SelectItem>
                                        <SelectItem value="MIDWEEK_SERVICE">Midweek Service</SelectItem>
                                        <SelectItem value="SPECIAL_EVENT">Special Event</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label>Preacher</Label>
                                <Input
                                    placeholder="Who ministered?"
                                    value={preacher}
                                    onChange={(e) => setPreacher(e.target.value)}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Sermon Topic</Label>
                                <Input
                                    placeholder="Title of the message"
                                    value={topic}
                                    onChange={(e) => setTopic(e.target.value)}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Start Time</Label>
                                <Input
                                    type="time"
                                    value={serviceStart}
                                    onChange={(e) => setServiceStart(e.target.value)}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>End Time</Label>
                                <Input
                                    type="time"
                                    value={serviceEnd}
                                    onChange={(e) => setServiceEnd(e.target.value)}
                                />
                            </div>
                        </CardContent>
                    </Card>

                    {/* ATTENDANCE */}
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle>Attendance Breakdown</CardTitle>
                            </div>
                            <div className="px-4 py-2 bg-primary/10 text-primary rounded-lg font-bold text-lg">
                                Total: {totalAttendance}
                            </div>
                        </CardHeader>
                        <CardContent className="grid md:grid-cols-4 gap-4">
                            <div className="space-y-2">
                                <Label>Men</Label>
                                <Input
                                    type="number"
                                    min="0"
                                    value={menCount}
                                    onChange={(e) => setMenCount(parseInt(e.target.value) || 0)}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Women</Label>
                                <Input
                                    type="number"
                                    min="0"
                                    value={womenCount}
                                    onChange={(e) => setWomenCount(parseInt(e.target.value) || 0)}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Teenagers</Label>
                                <Input
                                    type="number"
                                    min="0"
                                    value={teenagersCount}
                                    onChange={(e) => setTeenagersCount(parseInt(e.target.value) || 0)}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Children</Label>
                                <Input
                                    type="number"
                                    min="0"
                                    value={childrenCount}
                                    onChange={(e) => setChildrenCount(parseInt(e.target.value) || 0)}
                                />
                            </div>
                        </CardContent>
                    </Card>

                    {/* VISITOR FLOW */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Visitor Flow</CardTitle>
                            <CardDescription>Track first-timers and converts.</CardDescription>
                        </CardHeader>
                        <CardContent className="grid md:grid-cols-3 gap-4">
                            <div className="space-y-2">
                                <Label>First Timers</Label>
                                <Input
                                    type="number"
                                    min="0"
                                    value={firstTimers}
                                    onChange={(e) => setFirstTimers(parseInt(e.target.value) || 0)}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Second Timers</Label>
                                <Input
                                    type="number"
                                    min="0"
                                    value={secondTimers}
                                    onChange={(e) => setSecondTimers(parseInt(e.target.value) || 0)}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>New Converts</Label>
                                <Input
                                    type="number"
                                    min="0"
                                    value={newConverts}
                                    onChange={(e) => setNewConverts(parseInt(e.target.value) || 0)}
                                />
                            </div>
                        </CardContent>
                    </Card>

                    {/* FINANCIAL BREAKDOWN */}
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle>Financial Breakdown</CardTitle>
                                <CardDescription>Record offering, tithe, and other giving.</CardDescription>
                            </div>
                            <div className="text-right">
                                <p className="text-sm text-muted-foreground">Total Giving</p>
                                <p className="text-xl font-bold text-green-600">
                                    {currency === "NGN" ? "₦" : "$"}{financeBreakdown.reduce((sum, item) => sum + (item.amount || 0), 0).toLocaleString()}
                                </p>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {financeBreakdown.map((item, index) => (
                                <div key={index} className="flex gap-4 items-end">
                                    <div className="flex-1 space-y-2">
                                        <Label>Category</Label>
                                        <Input
                                            placeholder="e.g. Offering"
                                            value={item.category}
                                            onChange={(e) => {
                                                const newFinance = [...financeBreakdown];
                                                newFinance[index].category = e.target.value;
                                                setFinanceBreakdown(newFinance);
                                            }}
                                        />
                                    </div>
                                    <div className="flex-1 space-y-2">
                                        <Label>Amount</Label>
                                        <Input
                                            type="number"
                                            min="0"
                                            placeholder="0.00"
                                            value={item.amount}
                                            onChange={(e) => {
                                                const newFinance = [...financeBreakdown];
                                                newFinance[index].amount = parseFloat(e.target.value) || 0;
                                                setFinanceBreakdown(newFinance);
                                            }}
                                        />
                                    </div>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => {
                                            const newFinance = financeBreakdown.filter((_, i) => i !== index);
                                            setFinanceBreakdown(newFinance);
                                        }}
                                        className="text-red-500 hover:text-red-600 hover:bg-red-50"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </div>
                            ))}
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setFinanceBreakdown([...financeBreakdown, { category: "", amount: 0 }])}
                                className="w-full"
                            >
                                <Plus className="mr-2 h-4 w-4" /> Add Item
                            </Button>
                        </CardContent>
                    </Card>

                    {/* NOTES */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Notes</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Textarea
                                placeholder="Any observations, testimonies, or important notes..."
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                className="min-h-[100px]"
                            />
                        </CardContent>
                    </Card>

                    <div className="flex justify-end gap-3 pb-8">
                        <Button type="button" variant="ghost" onClick={() => router.back()}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={loading} className="min-w-[140px] bg-primary hover:bg-primary/90 text-primary-foreground">
                            {loading ? <Loader2 className="animate-spin mr-2 h-4 w-4" /> : <Save className="mr-2 h-4 w-4" />}
                            Save Report
                        </Button>
                    </div>
                </div>
            </form>
        </div>
    );
}
