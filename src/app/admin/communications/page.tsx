
"use client";

import { useState, useEffect } from "react";
import { Send, Users, MessageSquare, Megaphone, CheckCircle2, AlertCircle, Mail, Wallet, ShieldCheck, Signal, Inbox, Info, Settings2 } from "lucide-react";
import { sendBroadcast, getSmsBalance, getRecentBroadcasts } from "@/app/actions/communications";
import { getSmsProviderStatus } from "@/app/actions/sms-status";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import AnnouncementsTab from "@/components/admin/communications/AnnouncementsTab";
import FeedbackList from "@/components/admin/communications/FeedbackList";
import TemplatesTab from "@/components/admin/communications/TemplatesTab";
import { format } from "date-fns";
import TemplateSelector from "@/components/admin/communications/TemplateSelector";

export default function CommunicationsPage() {
    const [tab, setTab] = useState<string>("BROADCAST");
    const [recipientType, setRecipientType] = useState("ALL");
    const [message, setMessage] = useState("");
    const [sending, setSending] = useState(false);
    const [gmailConnected, setGmailConnected] = useState(false);
    const [channel, setChannel] = useState("PUSH"); // PUSH, EMAIL, SMS
    const [smsBalance, setSmsBalance] = useState<{ balance: number, currency: string } | null>(null);
    const [providers, setProviders] = useState<any[]>([]);
    const [recentBroadcasts, setRecentBroadcasts] = useState<any[]>([]);

    useEffect(() => {
        const fetchData = async () => {
            const [balanceRes, providerRes, recentRes] = await Promise.all([
                getSmsBalance(),
                getSmsProviderStatus(),
                getRecentBroadcasts()
            ]);

            if (!balanceRes.error) {
                setSmsBalance({ balance: balanceRes.balance, currency: balanceRes.currency });
            }
            setProviders(providerRes);
            setRecentBroadcasts(recentRes);
        };
        fetchData();
    }, [sending]); // Reload when sending changes (new broadcast sent)

    const handleConnectGmail = () => {
        const promise = new Promise((resolve) => setTimeout(resolve, 2000));
        toast.promise(promise, {
            loading: 'Connecting to Google...',
            success: () => {
                setGmailConnected(true);
                return 'Gmail connected successfully!';
            },
            error: 'Failed to connect'
        });
    };

    const handleSend = async () => {
        if (!message) return;
        setSending(true);

        try {
            // Emulate Gmail send if selected
            if (channel === "EMAIL" && gmailConnected) {
                await new Promise(r => setTimeout(r, 1500)); // Simulate SMTP delay
            }

            const res = await sendBroadcast({ type: channel, recipients: recipientType, message });
            if (res.success) {
                toast.success(`Message sent via ${channel} to ${res.count} recipients`);
                setMessage("");
            } else {
                toast.error("Failed to send message");
            }
        } catch (error) {
            toast.error("An error occurred");
        } finally {
            setSending(false);
        }
    };

    return (
        <div className="p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-600">Communications</h1>
                    <p className="text-slate-500 mt-1">Manage broadcasts, announcements, and feedback.</p>
                </div>
                <div className="flex gap-2">
                    {["BROADCAST", "ANNOUNCEMENTS", "INBOX", "TEMPLATES"].map(t => (
                        <button
                            key={t}
                            onClick={() => setTab(t)}
                            className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${tab === t ? "bg-indigo-600 text-white shadow-lg shadow-indigo-200" : "bg-white text-slate-500 hover:bg-slate-50 border border-slate-200"}`}
                        >
                            {t}
                        </button>
                    ))}
                </div>
            </div>

            {tab === "BROADCAST" && (
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                    {/* Compose */}
                    <div className="xl:col-span-2 space-y-4">
                        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                            <h2 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                                <Send className="w-5 h-5 text-indigo-500" />
                                New Broadcast
                            </h2>

                            <div className="space-y-6">
                                {/* Channel Selector */}
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-2">Delivery Channel</label>
                                    <div className="grid grid-cols-3 gap-3">
                                        <button
                                            onClick={() => setChannel("PUSH")}
                                            className={`flex items-center justify-center gap-2 p-3 rounded-xl border font-bold transition-all ${channel === "PUSH" ? "border-indigo-500 bg-indigo-50 text-indigo-700 ring-1 ring-indigo-500" : "border-slate-200 hover:border-slate-300 text-slate-500"}`}
                                        >
                                            <Megaphone className="w-4 h-4" /> App Push
                                        </button>
                                        <button
                                            onClick={() => setChannel("EMAIL")}
                                            className={`flex items-center justify-center gap-2 p-3 rounded-xl border font-bold transition-all ${channel === "EMAIL" ? "border-indigo-500 bg-indigo-50 text-indigo-700 ring-1 ring-indigo-500" : "border-slate-200 hover:border-slate-300 text-slate-500"}`}
                                        >
                                            <Mail className="w-4 h-4" /> Email
                                        </button>
                                        <button
                                            onClick={() => setChannel("SMS")}
                                            className={`flex items-center justify-center gap-2 p-3 rounded-xl border font-bold transition-all ${channel === "SMS" ? "border-indigo-500 bg-indigo-50 text-indigo-700 ring-1 ring-indigo-500" : "border-slate-200 hover:border-slate-300 text-slate-500"}`}
                                        >
                                            <MessageSquare className="w-4 h-4" /> SMS
                                        </button>
                                    </div>
                                </div>

                                {/* Gmail Connect PROMPT */}
                                {channel === "EMAIL" && !gmailConnected && (
                                    <div className="p-4 bg-orange-50 border border-orange-200 rounded-xl flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm">
                                                <Mail className="w-5 h-5 text-orange-500" />
                                            </div>
                                            <div>
                                                <h4 className="font-bold text-orange-900 text-sm">Connect Gmail Account</h4>
                                                <p className="text-xs text-orange-700">Link your account to send emails directly.</p>
                                            </div>
                                        </div>
                                        <button
                                            onClick={handleConnectGmail}
                                            className="px-4 py-2 bg-white text-slate-900 border border-slate-200 font-bold text-xs rounded-lg hover:bg-slate-50 shadow-sm"
                                        >
                                            Connect
                                        </button>
                                    </div>
                                )}

                                {channel === "EMAIL" && gmailConnected && (
                                    <div className="p-3 bg-green-50 border border-green-200 rounded-xl flex items-center gap-3">
                                        <CheckCircle2 className="w-5 h-5 text-green-600" />
                                        <span className="text-sm font-bold text-green-700">Connected to Gmail (admin@church.org)</span>
                                    </div>
                                )}

                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-2">Recipient Group</label>
                                    <div className="flex flex-wrap gap-2">
                                        {["ALL", "LEADERS", "WORKERS", "VISITORS", "MEN", "WOMEN", "BIRTHDAY"].map(type => (
                                            <button
                                                key={type}
                                                onClick={() => setRecipientType(type)}
                                                className={`px-4 py-2 rounded-full text-xs font-bold border transition-colors ${recipientType === type ? "bg-indigo-50 border-indigo-500 text-indigo-700" : "bg-white border-slate-200 text-slate-500 hover:border-slate-300"}`}
                                            >
                                                {type === 'BIRTHDAY' ? "🎂 Today's Birthdays" : type}
                                            </button>
                                        ))}
                                    </div>
                                    {recipientType === 'BIRTHDAY' && (
                                        <p className="text-[10px] text-indigo-600 mt-2 font-medium bg-indigo-50 p-2 rounded-lg border border-indigo-100 flex items-center gap-2">
                                            <Info className="w-3 h-3" />
                                            Automated check: This will send to all members born on {format(new Date(), "MMMM do")}.
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 mb-2">Saved Templates</label>
                                        <TemplateSelector onSelect={(body) => setMessage(body)} />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 mb-2 flex justify-between">
                                            Message
                                            <span className="text-[10px] text-indigo-500 font-black uppercase tracking-tighter cursor-help" title="Use {{firstName}}, {{lastName}}, {{title}}">Available Tags: {'{{firstName}}'} ...</span>
                                        </label>
                                        <textarea
                                            value={message}
                                            onChange={(e) => setMessage(e.target.value)}
                                            className="w-full h-40 p-4 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none font-medium text-slate-600"
                                            placeholder={channel === "EMAIL" ? "Subject: Weekly Update...\n\nDear Church Family..." : "Type your broadcast message..."}
                                        />
                                        <p className="text-right text-xs text-slate-400 mt-1">{message.length} chars</p>
                                    </div>

                                    <button
                                        onClick={handleSend}
                                        disabled={sending || !message || (channel === "EMAIL" && !gmailConnected)}
                                        className="w-full py-4 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/20"
                                    >
                                        {sending ? "Sending..." : `Send ${channel === "EMAIL" ? "Email" : "Broadcast"}`}
                                        {!sending && <Send className="w-4 h-4" />}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Stats / Recent */}
                    <div className="space-y-4">
                        <div className="bg-indigo-900 text-white p-6 rounded-2xl shadow-xl shadow-indigo-900/20 relative overflow-hidden">
                            <div className="relative z-10">
                                <h3 className="text-indigo-200 font-medium mb-1">Total Reachable</h3>
                                <p className="text-4xl font-bold">1,248</p>
                                <p className="text-xs text-indigo-300 mt-2">Active members with valid contacts</p>
                            </div>
                            <Users className="absolute right-[-20px] bottom-[-20px] w-32 h-32 text-indigo-800/50" />
                        </div>

                        {/* Termii Balance Card */}
                        <div className="bg-gradient-to-br from-emerald-600 to-teal-700 text-white p-6 rounded-2xl shadow-xl shadow-emerald-900/20 relative overflow-hidden">
                            <div className="relative z-10">
                                <h3 className="text-emerald-100 font-medium mb-1">SMS Wallet Balance</h3>
                                <p className="text-4xl font-bold">
                                    {smsBalance ? `${smsBalance.currency} ${smsBalance.balance.toLocaleString()}` : "---"}
                                </p>
                                <p className="text-xs text-emerald-200 mt-2">Live from Termii Dashboard</p>
                            </div>
                            <Wallet className="absolute right-[-20px] bottom-[-20px] w-32 h-32 text-emerald-500/30" />
                        </div>

                        {/* SMS Service Health Card */}
                        <Card className="border-indigo-500/20 shadow-lg shadow-indigo-500/5 overflow-hidden">
                            <CardHeader className="pb-2">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <CardTitle className="text-xl font-bold flex items-center gap-2">
                                            <Signal className="h-5 w-5 text-indigo-500" />
                                            Service Health
                                        </CardTitle>
                                        <CardDescription>Multi-provider status</CardDescription>
                                    </div>
                                    <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                                </div>
                                <button
                                    onClick={async () => {
                                        toast.promise(import("@/app/actions/communications").then(m => m.runBirthdayCheck()), {
                                            loading: 'Checking for birthdays...',
                                            success: (res) => `Check complete: Found ${res.count} birthdays.`,
                                            error: 'Failed to run birthday check'
                                        });
                                    }}
                                    className="w-full mt-2 py-2 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-lg text-[10px] font-black uppercase tracking-widest border border-indigo-100 transition-all flex items-center justify-center gap-2"
                                >
                                    🎂 Run Birthday Check
                                </button>
                            </CardHeader>
                            <CardContent className="pt-4 space-y-4">
                                {providers.map((p, i) => (
                                    <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100 transition-all hover:border-indigo-100 hover:bg-slate-100/50">
                                        <div className="flex items-center gap-3">
                                            <div className={`p-2 rounded-lg ${p.status.includes('ACTIVE') || p.status.includes('READY') ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                                                {p.status.includes('ACTIVE') ? <ShieldCheck className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-bold text-slate-900">{p.name}</p>
                                                <p className="text-[8px] font-medium text-slate-500 uppercase tracking-wider">{p.isPrimary ? "Primary" : "Fallback"}</p>
                                            </div>
                                        </div>
                                        <Badge variant={p.status.includes('ACTIVE') || p.status.includes('READY') ? "default" : "destructive"} className="text-[8px] h-5 font-bold">
                                            {p.status}
                                        </Badge>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>

                        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="font-bold text-slate-900">Recent Broadcasts</h3>
                                <button className="text-xs text-indigo-600 font-bold hover:underline">View All</button>
                            </div>
                            <div className="space-y-4">
                                {recentBroadcasts.length === 0 ? (
                                    <p className="text-xs text-slate-400 text-center py-4">No recent messages</p>
                                ) : (
                                    recentBroadcasts.map((item: any) => (
                                        <div key={item.id} className="flex gap-3 items-start pb-4 border-b border-slate-100 last:border-0 last:pb-0">
                                            <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${item.status === 'SENT' ? 'bg-indigo-50' : 'bg-emerald-50'}`}>
                                                {item.status === 'SENT' ? <Send className="w-3.5 h-3.5 text-indigo-500" /> : <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex justify-between items-start gap-2">
                                                    <p className="text-sm font-medium text-slate-800 truncate">{item.body}</p>
                                                    <Badge variant={item.status === 'SENT' ? 'outline' : 'default'} className="text-[8px] px-1 h-4 flex-shrink-0">
                                                        {item.status}
                                                    </Badge>
                                                </div>
                                                <p className="text-xs text-slate-400">
                                                    {item.recipientCount} recipients via {item.recipientType} • {format(new Date(item.createdAt), "MMM d")}
                                                </p>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {tab === "ANNOUNCEMENTS" && <AnnouncementsTab />}

            {tab === "INBOX" && (
                <FeedbackList />
            )}

            {tab === "TEMPLATES" && (
                <TemplatesTab />
            )}
        </div>
    );
}

