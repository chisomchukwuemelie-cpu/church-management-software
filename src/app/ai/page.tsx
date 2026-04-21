"use client";

import { useState } from "react";
import {
    Sparkles,
    Send,
    FileText,
    MessageSquare,
    TrendingUp,
    ChevronRight,
    Loader2,
    Copy,
    RefreshCw,
    Shield
} from "lucide-react";

export default function AIAssistantPage() {
    const [query, setQuery] = useState("");
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<string | null>(null);

    const handleAction = (type: string) => {
        setLoading(true);
        // Mocking AI response for demonstration
        setTimeout(() => {
            if (type === "sermon") {
                setResult("### Sermon Outline: Faith in the Storm\n\n**Scripture:** Mark 4:35-41\n\n1. **The Setting (vs 35-37):** Even when we follow Jesus' instructions, storms can arise. Understanding that peace doesn't depend on the absence of trouble.\n\n2. **The Question (vs 38):** 'Teacher, do you not care that we are perishing?' Addressing our internal fear when God seems silent.\n\n3. **The Command (vs 39):** 'Peace, be still!' The authority of Jesus over our external and internal chaos.\n\n4. **The Lesson (vs 40-41):** Shifting from fear to great awe of WHO is in the boat with us.");
            } else if (type === "announcement") {
                setResult("📢 **Church Announcement: Youth Takeover Sunday!**\n\nJoin us this Sunday, Feb 2nd, for a special service led entirely by our Teen Church! \n\n🔥 **What to expect:** High-energy worship, testimonies from our graduating class, and a powerful word from our Youth Pastor.\n\n📍 **Time:** 10:00 AM Sharp\n👉 **Bring a friend!** #NextGen #RhemaSuiteLife");
            } else if (type === "insight") { // The instruction had `text.toLowerCase().includes("data")` here, but the original code uses `type === "insight"`. Sticking to `type === "insight"` for consistency with the existing `handleAction` calls.
                setResult("📊 **Rhema Suite Growth Insight**\n\nBased on your data from the last 30 days:\n\n*   **Giving:** Weekly giving has increased by 12% following the 'Covenant Partners' series.\n*   **Visitor Retention:** 65% of first-time visitors in December returned for a second visit. \n*   **Recommendation:** Your Teen Church attendance is peaking at 10 AM. Consider starting a dedicated mid-week hang-out to further engagement.");
            }
            setLoading(false);
        }, 1500);
    };

    return (
        <div className="p-8 space-y-8 bg-[#0f172a] min-h-screen text-slate-200">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-primary rounded-2xl shadow-xl shadow-indigo-500/20 ring-1 ring-white/10 animate-pulse text-primary-foreground">
                        <Sparkles className="h-6 w-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold text-white tracking-tight">Rhema Suite AI Assistant</h1>
                        <p className="text-slate-400 mt-1">Your pro-level ministry partner for content and growth insights.</p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main AI Workspace */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-8 backdrop-blur-md shadow-2xl relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none">
                            <Sparkles className="h-48 w-48 text-primary" />
                        </div>

                        <h2 className="text-lg font-bold text-white mb-6">What would you like to build today?</h2>

                        <div className="space-y-4 relative z-10">
                            <div className="relative">
                                <textarea
                                    value={query}
                                    onChange={(e) => setQuery(e.target.value)}
                                    placeholder="e.g., 'Draft a warm welcome email for first-time visitors' or 'Give me a sermon outline on Joseph's persistence'..."
                                    className="w-full bg-slate-950/80 border border-slate-800 rounded-2xl px-6 py-4 text-white placeholder:text-slate-600 focus:ring-4 focus:ring-primary/20 outline-none transition-all resize-none font-medium h-32"
                                />
                                <button
                                    onClick={() => handleAction("custom")}
                                    disabled={!query || loading}
                                    className="absolute bottom-4 right-4 p-2 bg-primary hover:bg-primary/90 disabled:bg-slate-800 rounded-xl transition-all shadow-lg shadow-indigo-500/20 text-primary-foreground"
                                >
                                    {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
                                </button>
                            </div>

                            <div className="flex flex-wrap gap-2">
                                <button onClick={() => handleAction("sermon")} className="px-4 py-2 bg-slate-800/50 hover:bg-slate-800 rounded-full border border-slate-700 text-xs font-bold text-slate-300 transition-all flex items-center gap-2">
                                    <FileText className="h-3 w-3" /> Sermon Outline
                                </button>
                                <button onClick={() => handleAction("announcement")} className="px-4 py-2 bg-slate-800/50 hover:bg-slate-800 rounded-full border border-slate-700 text-xs font-bold text-slate-300 transition-all flex items-center gap-2">
                                    <MessageSquare className="h-3 w-3" /> Announcements
                                </button>
                                <button onClick={() => handleAction("insight")} className="px-4 py-2 bg-slate-800/50 hover:bg-slate-800 rounded-full border border-slate-700 text-xs font-bold text-slate-300 transition-all flex items-center gap-2">
                                    <TrendingUp className="h-3 w-3" /> Data Insight
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* AI Output Area */}
                    {result && (
                        <div className="bg-slate-900 border border-primary/20 rounded-2xl p-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <div className="flex justify-between items-start mb-6">
                                <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-widest">
                                    <Sparkles className="h-4 w-4" /> AI Generated Content
                                </div>
                                <div className="flex gap-2">
                                    <button onClick={() => setResult(null)} className="p-2 text-slate-500 hover:text-white transition-colors">
                                        <RefreshCw className="h-4 w-4" />
                                    </button>
                                    <button className="p-2 text-slate-500 hover:text-white transition-colors">
                                        <Copy className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>
                            <div className="prose prose-invert max-w-none prose-sm whitespace-pre-wrap text-slate-300 leading-relaxed font-medium">
                                {result}
                            </div>
                        </div>
                    )}
                </div>

                {/* Sidebar: AI Capabilities */}
                <div className="space-y-6">
                    <div className="p-6 bg-gradient-to-br from-slate-900 to-indigo-950 border border-white/5 rounded-2xl">
                        <h3 className="text-lg font-bold text-white mb-4">Pro Scenarios</h3>
                        <div className="space-y-4">
                            {[
                                { title: "Visitor Follow-up", desc: "Craft personalized paths for new guests." },
                                { title: "Giving Trends", desc: "Identify and predict contribution cycles." },
                                { title: "Staff Roster AI", desc: "Auto-generate best schedules for volunteers." }
                            ].map((scene, i) => (
                                <div key={i} className="group p-4 bg-slate-950/40 rounded-xl border border-white/5 hover:border-indigo-500/30 cursor-pointer transition-all">
                                    <div className="flex items-center justify-between mb-1">
                                        <p className="text-sm font-bold text-white group-hover:text-indigo-400 transition-colors">{scene.title}</p>
                                        <ChevronRight className="h-3 w-3 text-slate-600" />
                                    </div>
                                    <p className="text-[11px] text-slate-500">{scene.desc}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="p-6 bg-slate-900/50 border border-slate-800 rounded-2xl backdrop-blur-sm">
                        <h3 className="text-lg font-bold text-white mb-2">Private & Secure</h3>
                        <div className="flex items-center justify-center gap-2 mt-6">
                            <Shield className="w-4 h-4 text-emerald-500" />
                            <p className="text-xs text-slate-500 font-medium text-center">
                                Rhema Suite AI only processes your anonymized church metadata. No personal identifying information (PII)
                                is stored or shared with external LLM providers.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
