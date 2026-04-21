
"use client";

import { useState, useEffect } from "react";
import { User, Bell, Lock, Shield, Moon, LogOut, Share2, Globe, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useTheme } from "next-themes";
import { signOut } from "next-auth/react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";

export default function SettingsPage() {
    const [activeTab, setActiveTab] = useState("General");
    const { theme, setTheme } = useTheme();
    const [loading, setLoading] = useState(false);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    // Profile State
    const [profile, setProfile] = useState({
        firstName: "",
        lastName: "",
        email: "",
        bio: ""
    });

    // Notification State
    const [notifications, setNotifications] = useState({
        emailDigest: true,
        newMemberAlerts: true,
        eventReminders: false,
        systemUpdates: true
    });

    // Social Links State
    const [socials, setSocials] = useState({
        facebook: "",
        instagram: "",
        youtube: "",
        twitter: ""
    });

    // Localization State
    const [currency, setCurrency] = useState("USD");

    // Community Group Links
    const [groupLinks, setGroupLinks] = useState({
        whatsappGroupLink: "",
        workersGroupLink: "",
        leadersGroupLink: "",
        pastorsGroupLink: "",
    });

    const fetchSettings = async () => {
        try {
            const res = await fetch("/api/settings");
            const data = await res.json();
            if (data) {
                setProfile({
                    firstName: data.firstName || "",
                    lastName: data.lastName || "",
                    email: data.email || "",
                    bio: data.bio || ""
                });
                setNotifications({
                    emailDigest: data.emailDigest ?? true,
                    newMemberAlerts: data.newMemberAlerts ?? true,
                    eventReminders: data.eventReminders ?? false,
                    systemUpdates: data.systemUpdates ?? true
                });
                setSocials({
                    facebook: data.facebook || "",
                    instagram: data.instagram || "",
                    youtube: data.youtube || "",
                    twitter: data.twitter || ""
                });
                if (data.currency) setCurrency(data.currency);
                setGroupLinks({
                    whatsappGroupLink: data.whatsappGroupLink || "",
                    workersGroupLink: data.workersGroupLink || "",
                    leadersGroupLink: data.leadersGroupLink || "",
                    pastorsGroupLink: data.pastorsGroupLink || "",
                });
            }
        } catch (error) {
            console.error("Failed to load settings");
        }
    };

    useEffect(() => {
        fetchSettings();
    }, []);

    const toggleTheme = () => {
        setTheme(theme === "dark" ? "light" : "dark");
    };

    const handleSave = async () => {
        setLoading(true);
        try {
            await fetch("/api/settings", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...profile,
                    ...notifications,
                    ...socials,
                    ...groupLinks,
                    currency,
                })
            });
            toast.success("Settings saved successfully!");
        } catch (_error) {
            toast.error("Failed to save settings");
        } finally {
            setLoading(false);
        }
    };

    const renderContent = () => {
        switch (activeTab) {
            case "General":
                return (
                    <div className="space-y-6">
                        {/* Profile Section */}
                        <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm animate-in fade-in slide-in-from-right-4">
                            <div className="flex justify-between items-center mb-6">
                                <div>
                                    <h2 className="text-xl font-bold">General Profile</h2>
                                    <p className="text-sm text-gray-500">Update your personal information and bio.</p>
                                </div>
                                <button onClick={handleSave} disabled={loading} className="px-4 py-2 bg-violet-600 text-white rounded-lg text-sm font-medium hover:bg-violet-700 disabled:opacity-50">
                                    {loading ? "Saving..." : "Save Changes"}
                                </button>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">First Name</label>
                                    <input
                                        className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 focus:ring-2 focus:ring-violet-500/50"
                                        value={profile.firstName}
                                        onChange={(e) => setProfile({ ...profile, firstName: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Last Name</label>
                                    <input
                                        className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 focus:ring-2 focus:ring-violet-500/50"
                                        value={profile.lastName}
                                        onChange={(e) => setProfile({ ...profile, lastName: e.target.value })}
                                    />
                                </div>
                                <div className="col-span-1 md:col-span-2 space-y-2">
                                    <label className="text-sm font-medium">Email Address</label>
                                    <input
                                        className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 focus:ring-2 focus:ring-violet-500/50"
                                        value={profile.email}
                                        onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                                    />
                                </div>
                                <div className="col-span-1 md:col-span-2 space-y-2">
                                    <label className="text-sm font-medium">Bio</label>
                                    <textarea
                                        className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 focus:ring-2 focus:ring-violet-500/50 min-h-[100px]"
                                        value={profile.bio}
                                        onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Localization Section */}
                        <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm animate-in fade-in slide-in-from-right-4">
                            <div className="flex justify-between items-center mb-6">
                                <div>
                                    <h2 className="text-xl font-bold">Localization</h2>
                                    <p className="text-sm text-gray-500">Set your preferred currency and regional formats.</p>
                                </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <Label>Currency</Label>
                                    <Select value={currency} onValueChange={setCurrency}>
                                        <SelectTrigger className="w-full p-3 h-12 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 focus:ring-2 focus:ring-violet-500/50">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="USD">USD ($)</SelectItem>
                                            <SelectItem value="NGN">Nigerian Naira (₦)</SelectItem>
                                            <SelectItem value="GBP">British Pound (£)</SelectItem>
                                            <SelectItem value="EUR">Euro (€)</SelectItem>
                                            <SelectItem value="GHS">Ghanaian Cedi (₵)</SelectItem>
                                            <SelectItem value="KES">Kenyan Shilling (KSh)</SelectItem>
                                            <SelectItem value="ZAR">South African Rand (R)</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                        </div>

                        {/* Theme Section */}
                        <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm animate-in fade-in slide-in-from-right-4">
                            <div className="flex justify-between items-center">
                                <div>
                                    <h3 className="font-bold">Appearance</h3>
                                    <p className="text-sm text-gray-500">Customize your interface theme.</p>
                                </div>
                                <div className="flex bg-gray-100 dark:bg-gray-900 p-1 rounded-lg border border-gray-200 dark:border-gray-700">
                                    {mounted && (["light", "dark", "system"] as const).map((t) => (
                                        <button
                                            key={t}
                                            onClick={() => setTheme(t)}
                                            className={cn(
                                                "px-4 py-2 rounded-md text-sm font-medium transition-all capitalize",
                                                theme === t
                                                    ? "bg-white dark:bg-gray-700 text-violet-600 dark:text-violet-400 shadow-sm"
                                                    : "text-gray-500 hover:text-foreground dark:hover:text-gray-300"
                                            )}
                                        >
                                            {t}
                                        </button>
                                    ))}
                                    {!mounted && (
                                        <div className="px-4 py-2 rounded-md text-sm font-medium text-gray-400">Loading...</div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                );
            case "Notifications":
                return (
                    <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm animate-in fade-in slide-in-from-right-4">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold">Notification Preferences</h2>
                            <button onClick={handleSave} disabled={loading} className="px-4 py-2 bg-violet-600 text-white rounded-lg text-sm font-medium hover:bg-violet-700 disabled:opacity-50">
                                {loading ? "Saving..." : "Save Changes"}
                            </button>
                        </div>
                        <div className="space-y-6">
                            {[
                                { id: "emailDigest", title: "Email Digest", desc: "Receive a weekly summary of church activities." },
                                { id: "newMemberAlerts", title: "New Member Alerts", desc: "Get notified when a new member is registered." },
                                { id: "eventReminders", title: "Event Reminders", desc: "Receive reminders 24h before scheduled events." },
                                { id: "systemUpdates", title: "System Updates", desc: "Notifications about CMS maintenance and features." },
                            ].map((item, i) => (
                                <div key={i} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 rounded-xl">
                                    <div className="flex items-center gap-4">
                                        <div className="p-2 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
                                            <Bell size={20} className="text-violet-600" />
                                        </div>
                                        <div>
                                            <h4 className="font-medium text-foreground dark:text-gray-100">{item.title}</h4>
                                            <p className="text-sm text-gray-500">{item.desc}</p>
                                        </div>
                                    </div>
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={notifications[item.id as keyof typeof notifications]}
                                            onChange={(e) => setNotifications({ ...notifications, [item.id]: e.target.checked })}
                                            className="sr-only peer"
                                        />
                                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-violet-300 dark:peer-focus:ring-violet-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-violet-600"></div>
                                    </label>
                                </div>
                            ))}
                        </div>
                    </div>
                );
            case "Social Hub":
                return (
                    <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm animate-in fade-in slide-in-from-right-4">
                        <div className="flex justify-between items-center mb-6">
                            <div>
                                <h2 className="text-xl font-bold">Social Media Hub</h2>
                                <p className="text-sm text-gray-500">Manage links that appear on your public site and app.</p>
                            </div>
                            <button onClick={handleSave} disabled={loading} className="px-4 py-2 bg-violet-600 text-white rounded-lg text-sm font-medium hover:bg-violet-700 disabled:opacity-50">
                                {loading ? "Saving..." : "Save Changes"}
                            </button>
                        </div>
                        <div className="space-y-6 max-w-2xl">
                            {[
                                { id: "facebook", label: "Facebook Page URL", placeholder: "https://facebook.com/church..." },
                                { id: "instagram", label: "Instagram Handle/URL", placeholder: "https://instagram.com/..." },
                                { id: "youtube", label: "YouTube Channel URL", placeholder: "https://youtube.com/@..." },
                                { id: "twitter", label: "X (Twitter) URL", placeholder: "https://x.com/..." },
                                { id: "whatsapp", label: "WhatsApp Contact/Link", placeholder: "https://wa.me/..." },
                            ].map((item) => (
                                <div key={item.id} className="space-y-2">
                                    <label className="text-sm font-medium flex items-center gap-2">
                                        {item.label}
                                    </label>
                                    <input
                                        className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 focus:ring-2 focus:ring-violet-500/50"
                                        placeholder={item.placeholder}
                                        value={socials[item.id as keyof typeof socials]}
                                        onChange={(e) => setSocials({ ...socials, [item.id]: e.target.value })}
                                    />
                                </div>
                            ))}
                        </div>
                    </div>
                );
            case "Security":
                return (
                    <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm animate-in fade-in slide-in-from-right-4">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold">Security</h2>
                            <button disabled className="px-4 py-2 bg-violet-600 text-white rounded-lg text-sm font-medium opacity-50 cursor-not-allowed">
                                Update Password
                            </button>
                        </div>
                        <div className="space-y-4 max-w-md">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Current Password</label>
                                <input type="password" className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900" placeholder="••••••••" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">New Password</label>
                                <input type="password" className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900" placeholder="••••••••" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Confirm New Password</label>
                                <input type="password" className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900" placeholder="••••••••" />
                            </div>
                        </div>
                    </div>
                );
            case "Community Groups":
                return (
                    <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm animate-in fade-in slide-in-from-right-4">
                        <div className="flex justify-between items-center mb-6">
                            <div>
                                <h2 className="text-xl font-bold">Community Group Links</h2>
                                <p className="text-sm text-gray-500">Configure WhatsApp links sent to members via the Community Bot.</p>
                            </div>
                            <button onClick={handleSave} disabled={loading} className="px-4 py-2 bg-violet-600 text-white rounded-lg text-sm font-medium hover:bg-violet-700 disabled:opacity-50">
                                {loading ? "Saving..." : "Save Changes"}
                            </button>
                        </div>
                        <div className="space-y-5 max-w-2xl">
                            {[
                                { id: "whatsappGroupLink", label: "Main Church Community", desc: "Shown to all members.", placeholder: "https://chat.whatsapp.com/..." },
                                { id: "workersGroupLink", label: "Workers Group", desc: "Shown to Workers, Leaders & Pastors.", placeholder: "https://chat.whatsapp.com/..." },
                                { id: "leadersGroupLink", label: "Leaders Group", desc: "Shown to Leaders & Pastors.", placeholder: "https://chat.whatsapp.com/..." },
                                { id: "pastorsGroupLink", label: "Pastors Group", desc: "Shown to Pastors only.", placeholder: "https://chat.whatsapp.com/..." },
                            ].map((item) => (
                                <div key={item.id} className="space-y-1.5">
                                    <label className="text-sm font-bold flex items-center gap-2">
                                        <MessageSquare className="w-4 h-4 text-emerald-500" />
                                        {item.label}
                                    </label>
                                    <p className="text-xs text-gray-500">{item.desc}</p>
                                    <input
                                        className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 focus:ring-2 focus:ring-violet-500/50 text-sm"
                                        placeholder={item.placeholder}
                                        value={groupLinks[item.id as keyof typeof groupLinks]}
                                        onChange={(e) => setGroupLinks({ ...groupLinks, [item.id]: e.target.value })}
                                    />
                                </div>
                            ))}
                        </div>
                    </div>
                );
            case "Team Access":
                return (
                    <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm animate-in fade-in slide-in-from-right-4">
                        <div className="flex justify-between items-center mb-6">
                            <div>
                                <h2 className="text-xl font-bold">Team Access</h2>
                                <p className="text-sm text-gray-500">Manage admins and editors.</p>
                            </div>
                            <button className="px-4 py-2 bg-violet-600 text-white rounded-lg text-sm font-medium hover:bg-violet-700">
                                Invite Member
                            </button>
                        </div>
                        <div className="space-y-2">
                            {[
                                { name: `${profile.firstName} ${profile.lastName}` || "Admin User", email: profile.email || "admin@church.org", role: "Owner" },
                            ].map((u, i) => (
                                <div key={i} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 rounded-xl">
                                    <div className="flex items-center gap-3">
                                        <div className="h-10 w-10 bg-violet-100 text-violet-600 rounded-full flex items-center justify-center font-bold">
                                            {u.name[0]}
                                        </div>
                                        <div>
                                            <p className="font-bold">{u.name}</p>
                                            <p className="text-xs text-gray-500">{u.email}</p>
                                        </div>
                                    </div>
                                    <span className="px-2 py-1 bg-gray-200 dark:bg-gray-700 text-xs font-bold rounded-lg">{u.role}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                );
        }
    };

    return (
        <div className="space-y-8 p-8 pb-32 max-w-5xl mx-auto">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-foreground dark:text-gray-100">Settings</h1>
                    <p className="text-gray-500 dark:text-gray-400 mt-2">Manage your account and application preferences</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                {/* Navigation */}
                <div className="lg:col-span-1 space-y-2">
                    {[
                        { label: "General", icon: User },
                        { label: "Notifications", icon: Bell },
                        { label: "Social Hub", icon: Share2 },
                        { label: "Community Groups", icon: MessageSquare },
                        { label: "Security", icon: Lock },
                        { label: "Team Access", icon: Shield },
                    ].map((item, i) => (
                        <button
                            key={i}
                            onClick={() => setActiveTab(item.label)}
                            className={cn(
                                "w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all text-sm",
                                activeTab === item.label
                                    ? "bg-violet-600 text-white shadow-lg shadow-violet-500/20"
                                    : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                            )}
                        >
                            <item.icon size={18} />
                            {item.label}
                        </button>
                    ))}

                    <div className="pt-8 mt-8 border-t border-gray-100 dark:border-gray-800">
                        <button
                            onClick={() => signOut({ callbackUrl: "/login" })}
                            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/10"
                        >
                            <LogOut size={18} />
                            Sign Out
                        </button>
                    </div>
                </div>

                {/* Content */}
                <div className="lg:col-span-3 space-y-6">
                    {renderContent()}
                </div>
            </div>
        </div>
    );
}
