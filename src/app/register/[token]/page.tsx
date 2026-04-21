"use client";

import { useState, useEffect, use } from "react";
import { validateOnboardingToken, completeOnboarding } from "@/app/actions/onboarding";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import Image from "next/image";
import { Loader2, CheckCircle2 } from "lucide-react";

export default function RegisterPage({ params }: { params: Promise<{ token: string }> }) {
    const { token } = use(params);

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [member, setMember] = useState<any>(null);
    const [success, setSuccess] = useState(false);

    // Form state
    const [formData, setFormData] = useState({
        middleName: "",
        dob: "",
        gender: "",
        maritalStatus: "",
        address: "",
        city: "",
        state: "",
        occupation: "",
        email: "",
        role: "",
    });

    useEffect(() => {
        async function fetchToken() {
            try {
                const res = await validateOnboardingToken(token);
                if (res.valid && res.member) {
                    setMember(res.member);
                    setFormData({
                        middleName: res.member.middleName || "",
                        dob: res.member.dob ? new Date(res.member.dob).toISOString().split('T')[0] : "",
                        gender: res.member.gender || "",
                        maritalStatus: res.member.maritalStatus || "",
                        address: res.member.address || "",
                        city: res.member.city || "",
                        state: res.member.state || "",
                        occupation: res.member.occupation || "",
                        email: res.member.email || "",
                        role: res.member.role || "MEMBER",
                    });
                } else {
                    setError(res.error || "Invalid link");
                }
            } catch (err: any) {
                setError("An error occurred loading your details.");
            } finally {
                setLoading(false);
            }
        }
        fetchToken();
    }, [token]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSelectChange = (name: string, value: string) => {
        setFormData({ ...formData, [name]: value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const res = await completeOnboarding(token, formData);
            if (res.success) {
                setSuccess(true);
            } else {
                toast.error("Update Failed", {
                    description: res.error,
                });
            }
        } catch (err) {
            toast.error("Error", {
                description: "Something went wrong.",
            });
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-zinc-50 dark:bg-[#0a0a0a]">
                <div className="relative flex items-center justify-center w-16 h-16">
                    <Loader2 className="absolute h-8 w-8 animate-spin text-zinc-900 dark:text-zinc-100" />
                    <div className="absolute inset-0 rounded-full border border-zinc-200 dark:border-zinc-800 animate-ping opacity-20"></div>
                </div>
                <p className="mt-6 text-sm font-medium tracking-widest uppercase text-zinc-500 dark:text-zinc-500">Loading Profile</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-zinc-50 dark:bg-[#0a0a0a] p-4">
                <Card className="max-w-md w-full text-center p-8 border-none bg-white dark:bg-[#111111] shadow-2xl dark:shadow-none ring-1 ring-zinc-200 dark:ring-white/5 rounded-3xl">
                    <div className="mx-auto w-16 h-16 mb-6 rounded-full bg-red-50 dark:bg-red-500/10 flex items-center justify-center">
                        <span className="text-2xl">⚠️</span>
                    </div>
                    <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100 mb-3 tracking-tight">Link Expired or Invalid</h2>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed">{error}</p>
                </Card>
            </div>
        );
    }

    const { tenant } = member;

    if (success) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-zinc-50 dark:bg-[#0a0a0a] p-4 relative overflow-hidden">
                {/* Background accents */}
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-zinc-200 dark:bg-zinc-800 rounded-full mix-blend-multiply dark:mix-blend-color-dodge filter blur-3xl opacity-30 animate-blob"></div>
                <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-zinc-300 dark:bg-zinc-900 rounded-full mix-blend-multiply dark:mix-blend-color-dodge filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>

                <Card className="max-w-md w-full text-center p-8 sm:p-10 border-none bg-white/80 dark:bg-[#111111]/80 backdrop-blur-xl shadow-2xl dark:shadow-none ring-1 ring-black/5 dark:ring-white/10 rounded-3xl relative z-10">
                    <div className="flex justify-center mb-8 relative">
                        <div className="absolute inset-0 bg-zinc-100 dark:bg-white/10 rounded-full scale-150 animate-pulse opacity-50"></div>
                        <CheckCircle2 className="h-20 w-20 text-zinc-900 dark:text-zinc-100 relative z-10" />
                    </div>
                    <h2 className="text-3xl font-bold mb-3 tracking-tight text-zinc-900 dark:text-white">Profile Complete</h2>
                    <p className="text-zinc-500 dark:text-zinc-400 mb-8 leading-relaxed">
                        Thank you for registering, <span className="font-semibold text-zinc-900 dark:text-white">{member.firstName}</span>. Your digital membership card is being generated and will be sent via SMS shortly.
                    </p>
                    
                    <a href={`/login`} className="w-full inline-flex items-center justify-center rounded-xl text-sm font-semibold h-12 px-6 bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200 transition-all shadow-[0_0_20px_rgba(0,0,0,0.1)] dark:shadow-[0_0_20px_rgba(255,255,255,0.1)] active:scale-[0.98]">
                        Access Member Portal
                    </a>
                </Card>
            </div>
        );
    }

    return (
        <div className="flex flex-col items-center min-h-screen bg-zinc-50 dark:bg-[#0a0a0a] py-12 px-4 sm:px-6 relative overflow-hidden">
            {/* Subtle background gradients */}
            <div className="absolute top-0 inset-x-0 h-[500px] bg-gradient-to-b from-zinc-200/50 dark:from-white/5 to-transparent rounded-b-[100%] scale-150 -translate-y-1/2 opacity-60"></div>
            <Card className="max-w-2xl w-full border-none shadow-2xl dark:shadow-none bg-white/90 dark:bg-[#111111]/90 backdrop-blur-2xl ring-1 ring-zinc-200 dark:ring-white/10 rounded-[2rem] overflow-hidden relative z-10">
                <div className="bg-zinc-50 dark:bg-black/40 p-10 sm:p-12 flex flex-col items-center border-b border-zinc-200 dark:border-white/5 relative overflow-hidden">
                    {/* Abstract circular decorations behind logo */}
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-zinc-200 dark:bg-white/5 rounded-full blur-2xl opacity-50"></div>
                    
                    <div className="relative z-10 w-24 h-24 sm:w-28 sm:h-28 rounded-full border-4 border-white dark:border-[#1a1a1a] shadow-xl overflow-hidden bg-zinc-100 dark:bg-zinc-900 flex items-center justify-center mb-6">
                        {tenant?.logo ? (
                            <Image src={tenant.logo} alt={tenant.name || "Church Logo"} fill className="object-cover" />
                        ) : (
                            <span className="text-4xl font-bold text-zinc-400 dark:text-zinc-600">{tenant?.name?.charAt(0) || "C"}</span>
                        )}
                    </div>
                    <h1 className="text-3xl sm:text-4xl font-bold text-center tracking-tight text-zinc-900 dark:text-white mb-3">Welcome, {member.firstName}</h1>
                    <p className="text-center text-zinc-500 dark:text-zinc-400 text-sm sm:text-base max-w-md leading-relaxed">
                        Complete your profile to unlock your digital membership card and access the community platform.
                    </p>
                </div>

                <CardContent className="p-8 sm:p-12">
                    <form onSubmit={handleSubmit} className="space-y-10">
                        {/* Personal Info */}
                        <div className="space-y-6">
                            <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-zinc-400 dark:text-zinc-600 flex items-center">
                                <span className="mr-3">Personal Information</span>
                                <div className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800"></div>
                            </h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                <div className="space-y-3">
                                    <Label htmlFor="firstName" className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">First Name</Label>
                                    <Input id="firstName" value={member.firstName} disabled className="h-12 bg-zinc-100 dark:bg-zinc-900 border-none opacity-70" />
                                </div>
                                <div className="space-y-3">
                                    <Label htmlFor="lastName" className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">Last Name</Label>
                                    <Input id="lastName" value={member.lastName} disabled className="h-12 bg-zinc-100 dark:bg-zinc-900 border-none opacity-70" />
                                </div>
                            </div>
                            
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                <div className="space-y-3">
                                    <Label htmlFor="middleName" className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">Middle Name</Label>
                                    <Input id="middleName" name="middleName" value={formData.middleName} onChange={handleChange} placeholder="Optional" className="h-12 transition-all border-zinc-200 dark:border-zinc-800 bg-transparent focus:ring-1 focus:ring-zinc-900 dark:focus:ring-zinc-100 rounded-xl" />
                                </div>
                                <div className="space-y-3">
                                    <Label htmlFor="email" className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">Email Address</Label>
                                    <Input id="email" type="email" name="email" value={formData.email} onChange={handleChange} placeholder="you@example.com" className="h-12 transition-all border-zinc-200 dark:border-zinc-800 bg-transparent focus:ring-1 focus:ring-zinc-900 dark:focus:ring-zinc-100 rounded-xl" />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                <div className="space-y-3">
                                    <Label htmlFor="dob" className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">Date of Birth</Label>
                                    <Input id="dob" type="date" name="dob" value={formData.dob} onChange={handleChange} className="h-12 transition-all border-zinc-200 dark:border-zinc-800 bg-transparent focus:ring-1 focus:ring-zinc-900 dark:focus:ring-zinc-100 rounded-xl" />
                                </div>
                                <div className="space-y-3">
                                    <Label className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">Gender</Label>
                                    <Select value={formData.gender} onValueChange={(v) => handleSelectChange("gender", v)}>
                                        <SelectTrigger className="h-12 rounded-xl border-zinc-200 dark:border-zinc-800 bg-transparent">
                                            <SelectValue placeholder="Select Gender" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="MALE">Male</SelectItem>
                                            <SelectItem value="FEMALE">Female</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                            
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                <div className="space-y-3">
                                    <Label className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">Marital Status</Label>
                                    <Select value={formData.maritalStatus} onValueChange={(v) => handleSelectChange("maritalStatus", v)}>
                                        <SelectTrigger className="h-12 rounded-xl border-zinc-200 dark:border-zinc-800 bg-transparent">
                                            <SelectValue placeholder="Select Status" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="SINGLE">Single</SelectItem>
                                            <SelectItem value="MARRIED">Married</SelectItem>
                                            <SelectItem value="DIVORCED">Divorced</SelectItem>
                                            <SelectItem value="WIDOWED">Widowed</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-3">
                                    <Label htmlFor="occupation" className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">Occupation</Label>
                                    <Input id="occupation" name="occupation" value={formData.occupation} onChange={handleChange} placeholder="e.g. Software Engineer" className="h-12 transition-all border-zinc-200 dark:border-zinc-800 bg-transparent focus:ring-1 focus:ring-zinc-900 dark:focus:ring-zinc-100 rounded-xl" />
                                </div>
                            </div>
                        </div>

                        {/* Church Roles */}
                        <div className="space-y-6 pt-6">
                            <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-zinc-400 dark:text-zinc-600 flex items-center">
                                <span className="mr-3">Church Identity</span>
                                <div className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800"></div>
                            </h3>
                            <div className="space-y-3">
                                <Label className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">Role / Status</Label>
                                <Select value={formData.role} onValueChange={(v) => handleSelectChange("role", v)}>
                                    <SelectTrigger className="h-12 rounded-xl border-zinc-200 dark:border-zinc-800 bg-transparent">
                                        <SelectValue placeholder="Select your current role" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="MEMBER">General Member</SelectItem>
                                        <SelectItem value="WORKER">Department Worker</SelectItem>
                                        <SelectItem value="LEADER">Church Leader</SelectItem>
                                        <SelectItem value="PASTOR">Pastor</SelectItem>
                                    </SelectContent>
                                </Select>
                                <p className="text-xs text-zinc-500 dark:text-zinc-500 font-medium">This helps us connect you to the right WhatsApp communities and resources.</p>
                            </div>
                        </div>

                        {/* Address */}
                        <div className="space-y-6 pt-6">
                            <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-zinc-400 dark:text-zinc-600 flex items-center">
                                <span className="mr-3">Contact Address</span>
                                <div className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800"></div>
                            </h3>
                            <div className="space-y-3">
                                <Label htmlFor="address" className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">Street Address</Label>
                                <Input id="address" name="address" value={formData.address} onChange={handleChange} placeholder="123 Trinity Way" className="h-12 transition-all border-zinc-200 dark:border-zinc-800 bg-transparent focus:ring-1 focus:ring-zinc-900 dark:focus:ring-zinc-100 rounded-xl" />
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                <div className="space-y-3">
                                    <Label htmlFor="city" className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">City</Label>
                                    <Input id="city" name="city" value={formData.city} onChange={handleChange} placeholder="Lagos" className="h-12 transition-all border-zinc-200 dark:border-zinc-800 bg-transparent focus:ring-1 focus:ring-zinc-900 dark:focus:ring-zinc-100 rounded-xl" />
                                </div>
                                <div className="space-y-3">
                                    <Label htmlFor="state" className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">State / Region</Label>
                                    <Input id="state" name="state" value={formData.state} onChange={handleChange} placeholder="Lagos State" className="h-12 transition-all border-zinc-200 dark:border-zinc-800 bg-transparent focus:ring-1 focus:ring-zinc-900 dark:focus:ring-zinc-100 rounded-xl" />
                                </div>
                            </div>
                        </div>

                        <div className="pt-8">
                            <Button type="submit" className="w-full h-14 rounded-xl text-base font-semibold tracking-wide bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200 transition-all shadow-xl dark:shadow-[0_0_30px_rgba(255,255,255,0.15)] active:scale-[0.98]" disabled={submitting}>
                                {submitting ? (
                                    <>
                                        <Loader2 className="mr-3 h-6 w-6 animate-spin" />
                                        Processing...
                                    </>
                                ) : (
                                    "Generate Digitial Card"
                                )}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
