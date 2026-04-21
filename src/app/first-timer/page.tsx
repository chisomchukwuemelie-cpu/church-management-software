"use client";

import { registerFirstTimer, getDepartmentsForRegistration } from "@/app/actions/qr";
import { QRCodeSVG } from "qrcode.react";
import {
    UserPlus,
    Heart,
    Sparkles,
    ChevronRight,
    Loader2,
    CheckCircle2,
    Calendar,
    Users,
    ArrowLeft,
    MapPin,
    Briefcase,
    Globe,
    BookOpen,
    ShieldCheck
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export default function FirstTimerRegistrationPage({ searchParams }: { searchParams: { tenantId?: string } }) {
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [departments, setDepartments] = useState<any[]>([]);
    const [selectedDepts, setSelectedDepts] = useState<string[]>([]);
    const [registeredMemberCode, setRegisteredMemberCode] = useState("");
    const [formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        middleName: "",
        title: "",
        phone: "",
        email: "",
        gender: "",
        dob: "",
        maritalStatus: "",
        address: "",
        city: "",
        state: "",
        postalCode: "",
        occupation: "",
        nationality: "",
        previousChurch: "",
        howHeard: "",
        tenantId: searchParams.tenantId || "default-tenant-id"
    });

    useEffect(() => {
        loadDepts();
    }, []);

    const loadDepts = async () => {
        const data = await getDepartmentsForRegistration();
        setDepartments(data);
    };

    const toggleDept = (id: string) => {
        setSelectedDepts(prev =>
            prev.includes(id) ? prev.filter(d => d !== id) : [...prev, id]
        );
    };

    const totalSteps = 7;
    const progress = (step / totalSteps) * 100;

    const nextStep = () => setStep(prev => Math.min(prev + 1, totalSteps));
    const prevStep = () => setStep(prev => Math.max(prev - 1, 1));

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const res = await registerFirstTimer({
                ...formData,
                departmentIds: selectedDepts
            });
            if (res.success) {
                setRegisteredMemberCode(res.memberCode || "");
                setStep(7);
                toast.success("Welcome to the family!", {
                    description: "Registration complete! You've been automatically checked into today's service.",
                });
            } else {
                toast.error(res.error || "Registration failed");
            }
        } catch (error) {
            toast.error("An unexpected error occurred.");
        } finally {
            setLoading(false);
        }
    };

    const inputClasses = "w-full bg-slate-800/50 border border-slate-700/50 rounded-2xl px-5 py-4 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all placeholder:text-slate-600 appearance-none";
    const labelClasses = "text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-2 mb-2 block";

    return (
        <div className="min-h-screen bg-[#020617] text-slate-200 flex flex-col items-center justify-center p-6 relative overflow-hidden selection:bg-indigo-500/30">
            {/* Background elements */}
            <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-primary/5 blur-[120px] rounded-full text-primary-foreground" />
            <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-purple-600/5 blur-[120px] rounded-full text-white" />
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-[0.02] pointer-events-none" />

            <div className="max-w-xl w-full relative z-10">
                {/* Progress Indicator */}
                {step > 1 && step < 7 && (
                    <div className="mb-8 space-y-4">
                        <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-slate-500">
                            <span>Step {step - 1} of 5</span>
                            <span>{Math.round(((step - 1) / 5) * 100)}% Complete</span>
                        </div>
                        <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                            <motion.div
                                className="h-full bg-gradient-to-r from-indigo-500 to-purple-500"
                                initial={{ width: 0 }}
                                animate={{ width: `${((step - 1) / 5) * 100}%` }}
                                transition={{ duration: 0.5, ease: "circOut" }}
                            />
                        </div>
                    </div>
                )}

                <AnimatePresence mode="wait">
                    {step === 1 && (
                        <motion.div
                            key="intro"
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="text-center space-y-10 py-12"
                        >
                            <div className="relative inline-block">
                                <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full scale-150 animate-pulse text-primary-foreground" />
                                <div className="w-28 h-28 bg-gradient-to-br from-indigo-500 to-indigo-700 rounded-[2.5rem] flex items-center justify-center relative shadow-2xl shadow-indigo-500/40">
                                    <UserPlus className="w-14 h-14 text-white" />
                                </div>
                            </div>
                            <div className="space-y-4">
                                <h1 className="text-5xl font-black tracking-tight text-white italic">MEMBERSHIP <span className="text-primary uppercase not-italic">PORTAL</span></h1>
                                <p className="text-slate-400 font-medium leading-relaxed max-w-sm mx-auto">Welcome! We are excited that you've decided to officially join our family. Please take a moment to provide your details.</p>
                            </div>
                            <button
                                onClick={nextStep}
                                className="w-full py-6 bg-white text-slate-950 rounded-[2rem] font-black text-sm uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-slate-200 transition-all active:scale-95 shadow-2xl shadow-white/10"
                            >
                                START REGISTRATION
                                <ChevronRight className="w-5 h-5" />
                            </button>
                        </motion.div>
                    )}

                    {step === 2 && (
                        <motion.div
                            key="step2"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="space-y-8 bg-slate-900/40 backdrop-blur-2xl p-10 rounded-[3rem] border border-white/5 shadow-2xl"
                        >
                            <StepHeader title="Basic Information" subtitle="Let's start with your contact details" icon={<Sparkles className="w-6 h-6 text-primary" />} />
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className={labelClasses}>Title</label>
                                    <select
                                        className={inputClasses}
                                        value={formData.title}
                                        onChange={e => setFormData({ ...formData, title: e.target.value })}
                                    >
                                        <option value="">Select...</option>
                                        <option value="Mr">Mr.</option>
                                        <option value="Mrs">Mrs.</option>
                                        <option value="Miss">Miss</option>
                                        <option value="Ms">Ms.</option>
                                        <option value="Dr">Dr.</option>
                                        <option value="Pastor">Pastor</option>
                                    </select>
                                </div>
                                <div>
                                    <label className={labelClasses}>Gender</label>
                                    <select
                                        className={inputClasses}
                                        value={formData.gender}
                                        onChange={e => setFormData({ ...formData, gender: e.target.value })}
                                    >
                                        <option value="">Select...</option>
                                        <option value="MALE">Male</option>
                                        <option value="FEMALE">Female</option>
                                    </select>
                                </div>
                                <div className="md:col-span-2">
                                    <label className={labelClasses}>First Name</label>
                                    <input required className={inputClasses} placeholder="First Name" value={formData.firstName} onChange={e => setFormData({ ...formData, firstName: e.target.value })} />
                                </div>
                                <div className="md:col-span-2">
                                    <label className={labelClasses}>Last Name</label>
                                    <input required className={inputClasses} placeholder="Last Name" value={formData.lastName} onChange={e => setFormData({ ...formData, lastName: e.target.value })} />
                                </div>
                                <div className="md:col-span-2">
                                    <label className={labelClasses}>Phone Number</label>
                                    <input required type="tel" className={inputClasses} placeholder="+000 000 0000" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} />
                                </div>
                                <div className="md:col-span-2">
                                    <label className={labelClasses}>Email Address</label>
                                    <input type="email" className={inputClasses} placeholder="email@address.com" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} />
                                </div>
                            </div>
                            <div className="flex gap-4 pt-4">
                                <button onClick={prevStep} className="flex-1 py-4 bg-slate-800/50 text-slate-400 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-slate-800 transition-all"><ArrowLeft className="w-4 h-4" /> Back</button>
                                <button onClick={nextStep} className="flex-[2] py-4 bg-primary text-primary-foreground rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-primary/90 transition-all">Next Step <ChevronRight className="w-4 h-4" /></button>
                            </div>
                        </motion.div>
                    )}

                    {step === 3 && (
                        <motion.div
                            key="step3"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="space-y-8 bg-slate-900/40 backdrop-blur-2xl p-10 rounded-[3rem] border border-white/5 shadow-2xl"
                        >
                            <StepHeader title="Personal Details" subtitle="Help us know you better" icon={<Heart className="w-6 h-6 text-pink-400" />} />
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className={labelClasses}>Date of Birth</label>
                                    <input type="date" className={inputClasses} value={formData.dob} onChange={e => setFormData({ ...formData, dob: e.target.value })} />
                                </div>
                                <div>
                                    <label className={labelClasses}>Marital Status</label>
                                    <select
                                        className={inputClasses}
                                        value={formData.maritalStatus}
                                        onChange={e => setFormData({ ...formData, maritalStatus: e.target.value })}
                                    >
                                        <option value="">Select...</option>
                                        <option value="SINGLE">Single</option>
                                        <option value="MARRIED">Married</option>
                                        <option value="DIVORCED">Divorced</option>
                                        <option value="WIDOWED">Widowed</option>
                                    </select>
                                </div>
                                <div className="md:col-span-2">
                                    <label className={labelClasses}>Occupation</label>
                                    <div className="relative">
                                        <Briefcase className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                                        <input className={`${inputClasses} pl-12`} placeholder="e.g. Software Engineer" value={formData.occupation} onChange={e => setFormData({ ...formData, occupation: e.target.value })} />
                                    </div>
                                </div>
                                <div className="md:col-span-2">
                                    <label className={labelClasses}>Nationality</label>
                                    <div className="relative">
                                        <Globe className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                                        <input className={`${inputClasses} pl-12`} placeholder="e.g. Nigerian" value={formData.nationality} onChange={e => setFormData({ ...formData, nationality: e.target.value })} />
                                    </div>
                                </div>
                            </div>
                            <div className="flex gap-4 pt-4">
                                <button onClick={prevStep} className="flex-1 py-4 bg-slate-800/50 text-slate-400 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-slate-800 transition-all"><ArrowLeft className="w-4 h-4" /> Back</button>
                                <button onClick={nextStep} className="flex-[2] py-4 bg-primary text-primary-foreground rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-primary/90 transition-all">Next Step <ChevronRight className="w-4 h-4" /></button>
                            </div>
                        </motion.div>
                    )}

                    {step === 4 && (
                        <motion.div
                            key="step4"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="space-y-8 bg-slate-900/40 backdrop-blur-2xl p-10 rounded-[3rem] border border-white/5 shadow-2xl"
                        >
                            <StepHeader title="Residential Info" subtitle="Where are you located?" icon={<MapPin className="w-6 h-6 text-emerald-400" />} />
                            <div className="space-y-6">
                                <div>
                                    <label className={labelClasses}>Residential Address</label>
                                    <textarea className={`${inputClasses} min-h-[100px] resize-none`} placeholder="House number, Street name..." value={formData.address} onChange={e => setFormData({ ...formData, address: e.target.value })} />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className={labelClasses}>City</label>
                                        <input className={inputClasses} placeholder="Lagos" value={formData.city} onChange={e => setFormData({ ...formData, city: e.target.value })} />
                                    </div>
                                    <div>
                                        <label className={labelClasses}>State</label>
                                        <input className={inputClasses} placeholder="Lagos" value={formData.state} onChange={e => setFormData({ ...formData, state: e.target.value })} />
                                    </div>
                                </div>
                            </div>
                            <div className="flex gap-4 pt-4">
                                <button onClick={prevStep} className="flex-1 py-4 bg-slate-800/50 text-slate-400 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-slate-800 transition-all"><ArrowLeft className="w-4 h-4" /> Back</button>
                                <button onClick={nextStep} className="flex-[2] py-4 bg-primary text-primary-foreground rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-primary/90 transition-all">Next Step <ChevronRight className="w-4 h-4" /></button>
                            </div>
                        </motion.div>
                    )}

                    {step === 5 && (
                        <motion.div
                            key="step5"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="space-y-8 bg-slate-900/40 backdrop-blur-2xl p-10 rounded-[3rem] border border-white/5 shadow-2xl"
                        >
                            <StepHeader title="Service Units" subtitle="Which departments would you like to join?" icon={<ShieldCheck className="w-6 h-6 text-primary" />} />
                            <div className="grid grid-cols-1 gap-3 max-h-[350px] overflow-y-auto pr-2 custom-scrollbar">
                                {departments.length === 0 ? (
                                    <p className="text-slate-500 text-sm font-medium py-4 italic">No departments available for enrollment yet.</p>
                                ) : (
                                    departments.map(dept => (
                                        <button
                                            key={dept.id}
                                            type="button"
                                            onClick={() => toggleDept(dept.id)}
                                            className={`p-5 rounded-2xl border flex items-center justify-between transition-all text-left ${selectedDepts.includes(dept.id) ? "bg-primary/20 border-primary text-primary-foreground" : "bg-slate-800/30 border-slate-700/50 text-slate-400 hover:border-slate-600"}`}
                                        >
                                            <div>
                                                <p className="font-bold text-sm tracking-tight">{dept.name}</p>
                                                {dept.description && <p className="text-[10px] font-medium text-slate-500 mt-1 line-clamp-1">{dept.description}</p>}
                                            </div>
                                            {selectedDepts.includes(dept.id) && <CheckCircle2 className="w-5 h-5 text-primary" />}
                                        </button>
                                    ))
                                )}
                            </div>
                            <div className="flex gap-4 pt-4">
                                <button onClick={prevStep} className="flex-1 py-4 bg-slate-800/50 text-slate-400 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-slate-800 transition-all"><ArrowLeft className="w-4 h-4" /> Back</button>
                                <button onClick={nextStep} className="flex-[2] py-4 bg-primary text-primary-foreground rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-primary/90 transition-all">Next Step <ChevronRight className="w-4 h-4" /></button>
                            </div>
                        </motion.div>
                    )}

                    {step === 6 && (
                        <motion.div
                            key="step6"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="space-y-8 bg-slate-900/40 backdrop-blur-2xl p-10 rounded-[3rem] border border-white/5 shadow-2xl"
                        >
                            <StepHeader title="Spiritual Journey" subtitle="Final details for your record" icon={<BookOpen className="w-6 h-6 text-amber-400" />} />
                            <div className="space-y-6">
                                <div>
                                    <label className={labelClasses}>Previous Church (If any)</label>
                                    <input className={inputClasses} placeholder="Church name and location" value={formData.previousChurch} onChange={e => setFormData({ ...formData, previousChurch: e.target.value })} />
                                </div>
                                <div>
                                    <label className={labelClasses}>How did you hear about us?</label>
                                    <select
                                        className={inputClasses}
                                        value={formData.howHeard}
                                        onChange={e => setFormData({ ...formData, howHeard: e.target.value })}
                                    >
                                        <option value="">Select...</option>
                                        <option value="SOCIAL_MEDIA">Social Media</option>
                                        <option value="FRIEND">Invited by a Friend</option>
                                        <option value="EVANGELISM">Evangelism / Outreach</option>
                                        <option value="RADIO">Radio / TV</option>
                                        <option value="FLYER">Flyer / Billboard</option>
                                        <option value="OTHER">Other</option>
                                    </select>
                                </div>
                            </div>
                            <div className="flex gap-4 pt-4">
                                <button onClick={prevStep} className="flex-1 py-4 bg-slate-800/50 text-slate-400 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-slate-800 transition-all"><ArrowLeft className="w-4 h-4" /> Back</button>
                                <button
                                    onClick={handleSubmit}
                                    disabled={loading}
                                    className="flex-[2] py-5 bg-primary text-primary-foreground rounded-3xl font-black text-sm uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-primary/90 transition-all active:scale-95 shadow-xl shadow-indigo-600/20"
                                >
                                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "COMPLETE MEMBERSHIP"}
                                </button>
                            </div>
                        </motion.div>
                    )}

                    {step === 7 && (
                        <motion.div
                            key="success"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="text-center space-y-8"
                        >
                            <div className="relative inline-block">
                                <div className="absolute inset-0 bg-emerald-500/20 blur-3xl rounded-full scale-150 text-white" />
                                <div className="w-28 h-28 bg-emerald-500/10 rounded-[2.5rem] flex items-center justify-center mx-auto border border-emerald-500/20 relative">
                                    <CheckCircle2 className="w-14 h-14 text-emerald-500" />
                                </div>
                            </div>
                            <div className="space-y-4">
                                <h1 className="text-5xl font-black tracking-tight italic text-white underline decoration-indigo-500 decoration-[12px] underline-offset-[12px]">WELCOME HOME.</h1>
                                <p className="text-slate-400 font-medium leading-relaxed max-w-sm mx-auto pt-6">Thank you for joining us, {formData.firstName}! You&apos;ve been automatically checked into today&apos;s service.</p>
                            </div>

                            {/* Auto-check-in confirmation */}
                            <div className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-xs font-black uppercase tracking-widest text-white">
                                <ShieldCheck className="w-4 h-4" />
                                Checked In Automatically
                            </div>

                            {/* QR Code for future scanning */}
                            {registeredMemberCode && (
                                <div className="p-8 bg-slate-900/60 rounded-[2.5rem] border border-white/10 space-y-4">
                                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Your Membership QR Code</p>
                                    <div className="bg-white p-4 rounded-2xl inline-block shadow-xl">
                                        <QRCodeSVG value={registeredMemberCode} size={180} level="H" fgColor="#1e1b4b" includeMargin={false} />
                                    </div>
                                    <p className="text-xs text-slate-400 font-mono">{registeredMemberCode}</p>
                                    <p className="text-[10px] text-slate-600 font-bold">Screenshot this QR code for future check-ins</p>
                                </div>
                            )}

                            <div className="grid grid-cols-1 gap-4 pt-4">
                                <LandingCard icon={<Calendar className="w-5 h-5 text-primary" />} title="Foundation School" subtitle="Learn our core beliefs and values" />
                                <LandingCard icon={<Users className="w-5 h-5 text-emerald-400" />} title="Service Groups" subtitle="Find a place to serve and contribute" />
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}

function StepHeader({ title, subtitle, icon }: { title: string, subtitle: string, icon: React.ReactNode }) {
    return (
        <div className="flex items-center gap-5">
            <div className="w-12 h-12 bg-slate-800 rounded-2xl flex items-center justify-center">
                {icon}
            </div>
            <div>
                <h2 className="text-2xl font-black text-white italic">{title}</h2>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">{subtitle}</p>
            </div>
        </div>
    );
}

function LandingCard({ icon, title, subtitle }: { icon: React.ReactNode, title: string, subtitle: string }) {
    return (
        <div className="p-6 bg-slate-900/40 rounded-[2rem] border border-white/5 flex items-center gap-6 text-left group hover:bg-slate-800 transition-all cursor-pointer">
            <div className="w-12 h-12 bg-slate-800/80 rounded-2xl flex items-center justify-center group-hover:bg-indigo-600/20 transition-colors">
                {icon}
            </div>
            <div className="flex-1">
                <h4 className="text-sm font-black text-white uppercase tracking-wider">{title}</h4>
                <p className="text-xs text-slate-500 font-bold">{subtitle}</p>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-700 group-hover:text-indigo-500 transition-all" />
        </div>
    );
}
