
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createServiceReport } from "@/app/actions/reports";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Loader2, Save } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

export default function NewServiceReportPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);

    // Form State
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [serviceType, setServiceType] = useState("SUNDAY_SERVICE");
    const [menCount, setMenCount] = useState(0);
    const [womenCount, setWomenCount] = useState(0);
    const [childrenCount, setChildrenCount] = useState(0);

    // Visitor Flow
    const [firstTimers, setFirstTimers] = useState(0);
    const [secondTimers, setSecondTimers] = useState(0);
    const [newConverts, setNewConverts] = useState(0);

    const [notes, setNotes] = useState("");

    const totalAttendance = menCount + womenCount + childrenCount;

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setLoading(true);

        try {
            const res = await createServiceReport({
                date: new Date(date),
                serviceType,
                menCount,
                womenCount,
                childrenCount,
                firstTimers,
                secondTimers,
                newConverts,
                notes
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
                        <CardContent className="grid md:grid-cols-3 gap-4">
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

                    <div className="flex justify-end gap-3">
                        <Button type="button" variant="ghost" onClick={() => router.back()}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={loading} className="min-w-[140px]">
                            {loading ? <Loader2 className="animate-spin mr-2 h-4 w-4" /> : <Save className="mr-2 h-4 w-4" />}
                            Save Report
                        </Button>
                    </div>
                </div>
            </form>
        </div>
    );
}
