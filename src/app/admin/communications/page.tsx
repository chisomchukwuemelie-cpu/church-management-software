"use client";

import { useState } from "react";
import { Send, Users, MessageSquare, Megaphone, CheckCircle2, AlertCircle, Mail } from "lucide-react";
import { sendBroadcast } from "@/app/actions/communications";
import { toast } from "sonner";
import AnnouncementsTab from "@/components/admin/communications/AnnouncementsTab";

export default function CommunicationsPage() {
    const [tab, setTab] = useState("BROADCAST");
    const [recipientType, setRecipientType] = useState("ALL");
    const [message, setMessage] = useState("");
    const [sending, setSending] = useState(false);
    const [gmailConnected, setGmailConnected] = useState(false);
    const [channel, setChannel] = useState("PUSH"); // PUSH, EMAIL, SMS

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
                    {["BROADCAST", "ANNOUNCEMENTS", "INBOX"].map(t => (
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
                                        {["ALL", "LEADERS", "WORKERS", "VISITORS", "MEN", "WOMEN"].map(type => (
                                            <button
                                                key={type}
                                                onClick={() => setRecipientType(type)}
                                                className={`px-4 py-2 rounded-full text-xs font-bold border transition-colors ${recipientType === type ? "bg-indigo-50 border-indigo-500 text-indigo-700" : "bg-white border-slate-200 text-slate-500 hover:border-slate-300"}`}
                                            >
                                                {type}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-2">Message</label>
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

                        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="font-bold text-slate-900">Recent Broadcasts</h3>
                                <button className="text-xs text-indigo-600 font-bold hover:underline">View All</button>
                            </div>
                            <div className="space-y-4">
                                {[1, 2, 3].map(i => (
                                    <div key={i} className="flex gap-3 items-start pb-4 border-b border-slate-100 last:border-0 last:pb-0">
                                        <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0">
                                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium text-slate-800 line-clamp-1">Sunday Service Reminder</p>
                                            <p className="text-xs text-slate-400">Sent via Push • 2 days ago</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {tab === "ANNOUNCEMENTS" && <AnnouncementsTab />}

            {tab === "INBOX" && (
                <div className="flex flex-col items-center justify-center py-20 text-slate-400">
                    <MessageSquare className="w-12 h-12 mb-4 opacity-50" />
                    <p>Inbox feature coming soon.</p>
                </div>
            )}
        </div>
    );
}
