"use client";

import { useState, useEffect, use, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    MessageSquare, ExternalLink, CheckCircle2, Loader2,
    Users2, Crown, Shield, Church, Sparkles
} from "lucide-react";
import Image from "next/image";

// ─── Types ──────────────────────────────────────────────────────────────────

type GroupLink = {
    label: string;
    url: string;
    icon: "church" | "crown" | "shield" | "users";
    color: string;
    glow: string;
};

type ConnectData = {
    member: {
        firstName: string;
        lastName: string;
        role: string;
        status: string;
        avatar: string | null;
        departmentMembers: Array<{
            department: { name: string; whatsappLink: string | null };
        }>;
        tenant: {
            name: string;
            logo: string | null;
            settings?: {
                whatsappGroupLink: string | null;
                workersGroupLink: string | null;
                leadersGroupLink: string | null;
                pastorsGroupLink: string | null;
            } | null;
        } | null;
    };
};

type BotMessage = {
    id: string;
    type: "bot" | "links";
    text?: string;
    links?: GroupLink[];
};

// ─── Star-field canvas ───────────────────────────────────────────────────────

function StarField() {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        let animId: number;

        const resize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };
        resize();
        window.addEventListener("resize", resize);

        const COUNT = 110;
        const stars = Array.from({ length: COUNT }, () => ({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            r: Math.random() * 1.1 + 0.2,
            speed: Math.random() * 0.18 + 0.04,
            alpha: Math.random(),
            dir: Math.random() > 0.5 ? 1 : -1,
        }));

        const draw = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            for (const s of stars) {
                s.alpha += s.dir * s.speed * 0.012;
                if (s.alpha >= 1) { s.alpha = 1; s.dir = -1; }
                if (s.alpha <= 0) { s.alpha = 0; s.dir = 1; }
                ctx.beginPath();
                ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(180, 255, 220, ${s.alpha * 0.55})`;
                ctx.fill();
            }
            animId = requestAnimationFrame(draw);
        };
        draw();

        return () => {
            window.removeEventListener("resize", resize);
            cancelAnimationFrame(animId);
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            className="pointer-events-none fixed inset-0 z-0"
            style={{ opacity: 0.75 }}
        />
    );
}

// ─── Shimmer typing indicator ─────────────────────────────────────────────────

function TypingBubble() {
    return (
        <motion.div
            key="typing"
            initial={{ opacity: 0, y: 8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.95 }}
            className="max-w-[5.5rem]"
        >
            <div className="relative bg-[#111]/90 border border-white/[0.07] rounded-2xl rounded-tl-sm px-4 py-3 inline-flex items-center gap-1.5 shadow-lg backdrop-blur-md overflow-hidden">
                {/* shimmer sweep */}
                <motion.div
                    className="absolute inset-0 -translate-x-full"
                    style={{
                        background: "linear-gradient(90deg, transparent 0%, rgba(52,211,153,0.08) 50%, transparent 100%)",
                    }}
                    animate={{ translateX: ["−100%", "200%"] }}
                    transition={{ repeat: Infinity, duration: 1.6, ease: "linear" }}
                />
                {[0, 1, 2].map((i) => (
                    <motion.div
                        key={i}
                        className="w-1.5 h-1.5 bg-emerald-400/70 rounded-full"
                        animate={{ y: [0, -5, 0], opacity: [0.4, 1, 0.4] }}
                        transition={{
                            repeat: Infinity,
                            duration: 0.85,
                            delay: i * 0.16,
                            ease: "easeInOut",
                        }}
                    />
                ))}
            </div>
        </motion.div>
    );
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function getGroupLinks(data: ConnectData["member"]): GroupLink[] {
    const links: GroupLink[] = [];
    const settings = data.tenant?.settings;
    const role = data.role?.toUpperCase();

    if (settings?.whatsappGroupLink) {
        links.push({
            label: `${data.tenant?.name || "Church"} Community`,
            url: settings.whatsappGroupLink,
            icon: "church",
            color: "from-emerald-500/90 to-teal-600/90",
            glow: "shadow-emerald-500/30",
        });
    }
    if (role === "PASTOR" && settings?.pastorsGroupLink) {
        links.push({
            label: "Pastors Group",
            url: settings.pastorsGroupLink,
            icon: "crown",
            color: "from-amber-400/90 to-amber-600/90",
            glow: "shadow-amber-500/30",
        });
    }
    if ((role === "LEADER" || role === "PASTOR") && settings?.leadersGroupLink) {
        links.push({
            label: "Leaders Group",
            url: settings.leadersGroupLink,
            icon: "shield",
            color: "from-indigo-500/90 to-indigo-700/90",
            glow: "shadow-indigo-500/30",
        });
    }
    if ((role === "WORKER" || role === "LEADER" || role === "PASTOR") && settings?.workersGroupLink) {
        links.push({
            label: "Workers Group",
            url: settings.workersGroupLink,
            icon: "users",
            color: "from-blue-500/90 to-blue-700/90",
            glow: "shadow-blue-500/30",
        });
    }
    for (const dm of data.departmentMembers || []) {
        if (dm.department.whatsappLink) {
            links.push({
                label: `${dm.department.name} Dept`,
                url: dm.department.whatsappLink,
                icon: "users",
                color: "from-rose-500/90 to-rose-700/90",
                glow: "shadow-rose-500/30",
            });
        }
    }
    return links;
}

function IconComponent({ type, className }: { type: GroupLink["icon"]; className?: string }) {
    switch (type) {
        case "church": return <Church className={className} />;
        case "crown":  return <Crown  className={className} />;
        case "shield": return <Shield className={className} />;
        default:       return <Users2 className={className} />;
    }
}

function getRoleLabel(role: string): string {
    const map: Record<string, string> = {
        PASTOR: "Pastor", LEADER: "Leader", WORKER: "Worker",
        MEMBER: "Member", VISITOR: "Guest",
    };
    return map[role?.toUpperCase()] ?? "Member";
}

function getRoleBadge(role: string): { label: string; color: string } {
    const map: Record<string, { label: string; color: string }> = {
        PASTOR:  { label: "Pastor",      color: "bg-amber-500/20 text-amber-400 border-amber-500/30" },
        LEADER:  { label: "Leader",      color: "bg-indigo-500/20 text-indigo-400 border-indigo-500/30" },
        WORKER:  { label: "Worker",      color: "bg-blue-500/20 text-blue-400 border-blue-500/30" },
        MEMBER:  { label: "Member",      color: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30" },
        VISITOR: { label: "First Timer", color: "bg-rose-500/20 text-rose-400 border-rose-500/30" },
    };
    return map[role?.toUpperCase()] ?? { label: "Member", color: "bg-white/10 text-white/60 border-white/10" };
}

// ─── Script builder ───────────────────────────────────────────────────────────

function buildScript(member: ConnectData["member"], links: GroupLink[]): BotMessage[] {
    const name   = member.firstName;
    const church = member.tenant?.name || "our community";
    const role   = member.role?.toUpperCase();
    const isFirstTimer = member.status?.toUpperCase() === "VISITOR";
    const script: BotMessage[] = [];

    // 1. Warm personal greeting
    script.push({
        id: "greet", type: "bot",
        text: `Hey ${name}! 👋 So glad you're here.`,
    });

    // 2. Role-specific welcome
    if (isFirstTimer) {
        script.push({
            id: "ft_welcome", type: "bot",
            text: `Welcome to ${church}! This is your very first Sunday with us — and we genuinely hope it's the first of many. You're officially part of the family now. 🙏`,
        });
        script.push({
            id: "ft_gettingtoknow", type: "bot",
            text: `We'd love to get to know you better and keep you connected. Our community groups are the heartbeat of church life — prayer, updates, fellowships, and more all happen there.`,
        });
    } else if (role === "PASTOR") {
        script.push({
            id: "pastor_welcome", type: "bot",
            text: `Pastor ${name}, thank you for your faithful dedication to this house. Your leadership and heart for people make all the difference. 🙌`,
        });
        script.push({
            id: "pastor_gettingtoknow", type: "bot",
            text: `Your ministry groups are ready for you below — your dedicated spaces for leadership coordination, pastoral care, and community.`,
        });
    } else if (role === "LEADER") {
        script.push({
            id: "leader_welcome", type: "bot",
            text: `Great to see you, ${name}! As a leader in ${church}, you carry the vision forward — and this portal is your command centre. 🔥`,
        });
        script.push({
            id: "leader_gettingtoknow", type: "bot",
            text: `Jump into your groups below to stay coordinated with the team, get ministry updates, and keep things moving.`,
        });
    } else if (role === "WORKER") {
        script.push({
            id: "worker_welcome", type: "bot",
            text: `${name}, it's great to see you! Your service is truly felt in this house — thank you for everything you bring. ✨`,
        });
        script.push({
            id: "worker_gettingtoknow", type: "bot",
            text: `Your team groups are below — the best place to stay in sync with your fellow workers and catch all the important updates before Sunday.`,
        });
    } else {
        script.push({
            id: "member_welcome", type: "bot",
            text: `Welcome back, ${name}! ${church} is better with you in it. This is your personal gateway to stay plugged into everything happening in the community.`,
        });
        script.push({
            id: "member_gettingtoknow", type: "bot",
            text: `Your community groups are just a tap away. These spaces are where announcements are made, prayers are shared, and friendships grow. 💬`,
        });
    }

    // 3. Links or fallback
    if (links.length > 0) {
        script.push({ id: "links", type: "links", links });
    } else {
        script.push({
            id: "no_links", type: "bot",
            text: `Your admin is still putting the groups together — they'll be ready soon! Check back in a little while and you'll find everything right here. 😊`,
        });
    }

    return script;
}

// ─── Page component ───────────────────────────────────────────────────────────

export default function ConnectPage({ params }: { params: Promise<{ token: string }> }) {
    const { token } = use(params);
    const [loading, setLoading]   = useState(true);
    const [error, setError]       = useState<string | null>(null);
    const [data, setData]         = useState<ConnectData | null>(null);
    const [messages, setMessages] = useState<BotMessage[]>([]);
    const [msgIndex, setMsgIndex] = useState(0);
    const [isTyping, setIsTyping] = useState(false);
    const bottomRef = useRef<HTMLDivElement>(null);

    // Fetch member data
    useEffect(() => {
        async function load() {
            try {
                const res = await fetch(`/api/connect/${token}`);
                if (!res.ok) {
                    const err = await res.json();
                    setError(err.error || "Invalid or expired link.");
                } else {
                    const json = await res.json();
                    setData(json);
                }
            } catch {
                setError("Something went wrong. Please try again.");
            } finally {
                setLoading(false);
            }
        }
        load();
    }, [token]);

    // Build script once data is ready
    useEffect(() => {
        if (!data) return;
        const links = getGroupLinks(data.member);
        setMessages(buildScript(data.member, links));
    }, [data]);

    // Stream messages with typing indicator
    useEffect(() => {
        if (msgIndex >= messages.length) return;

        const current   = messages[msgIndex];
        const isFirst   = msgIndex === 0;
        const isLinks   = current.type === "links";

        const preDelay      = isFirst ? 350 : isLinks ? 600 : 950;
        const typingDuration = isFirst ? 0 : isLinks ? 0 : 1200;

        const preTimer = setTimeout(() => {
            if (typingDuration > 0) setIsTyping(true);
            const showTimer = setTimeout(() => {
                setIsTyping(false);
                setMsgIndex((i) => i + 1);
            }, typingDuration);
            return () => clearTimeout(showTimer);
        }, preDelay);

        return () => clearTimeout(preTimer);
    }, [msgIndex, messages]);

    // Auto-scroll
    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [msgIndex, isTyping]);

    // ── Loading state ──────────────────────────────────────────────────────────
    if (loading) {
        return (
            <div className="min-h-screen bg-[#030303] flex items-center justify-center">
                <StarField />
                <div className="flex flex-col items-center gap-5 relative z-10">
                    <div className="relative">
                        <div className="absolute inset-0 bg-emerald-500/30 blur-2xl rounded-full scale-150 animate-pulse" />
                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center relative shadow-2xl shadow-emerald-500/40">
                            <Church className="w-7 h-7 text-white" />
                        </div>
                    </div>
                    <div className="flex flex-col items-center gap-2">
                        <Loader2 className="w-5 h-5 animate-spin text-emerald-500" />
                        <p className="text-emerald-500/50 text-[11px] uppercase tracking-[0.25em] font-black">Connecting...</p>
                    </div>
                </div>
            </div>
        );
    }

    // ── Error state ────────────────────────────────────────────────────────────
    if (error) {
        return (
            <div className="min-h-screen bg-[#030303] flex items-center justify-center p-6">
                <StarField />
                <div className="max-w-sm w-full text-center space-y-5 bg-white/[0.03] backdrop-blur-2xl p-8 rounded-[2rem] border border-white/5 shadow-2xl relative z-10">
                    <div className="w-16 h-16 rounded-[1.5rem] bg-red-500/10 flex items-center justify-center mx-auto border border-red-500/20">
                        <MessageSquare className="w-8 h-8 text-red-400" />
                    </div>
                    <div>
                        <h2 className="text-xl font-black text-white tracking-tight">Access Denied</h2>
                        <p className="text-sm text-white/40 mt-2 font-medium leading-relaxed">{error}</p>
                    </div>
                </div>
            </div>
        );
    }

    const member  = data!.member;
    const badge   = getRoleBadge(member.role);
    const initials = `${member.firstName[0] ?? ""}${member.lastName[0] ?? ""}`.toUpperCase();

    // ── Main chat UI ──────────────────────────────────────────────────────────
    return (
        <div
            className="min-h-screen bg-[#030303] text-slate-200 flex flex-col relative overflow-hidden selection:bg-emerald-500/30"
            style={{ fontFamily: "'Inter', 'SF Pro Display', system-ui, sans-serif" }}
        >
            {/* Star-field */}
            <StarField />

            {/* Ambient glow blobs */}
            <div className="pointer-events-none fixed inset-0 z-[1] overflow-hidden">
                <div className="absolute -top-40 -left-40 w-[520px] h-[520px] bg-emerald-900/20 rounded-full blur-[140px]" />
                <div className="absolute -bottom-40 -right-40 w-[520px] h-[520px] bg-teal-900/12 rounded-full blur-[120px]" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] bg-emerald-950/25 rounded-full blur-[100px]" />
                {/* Fine grid overlay */}
                <div
                    className="absolute inset-0 opacity-[0.012]"
                    style={{
                        backgroundImage: `linear-gradient(rgba(255,255,255,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.4) 1px, transparent 1px)`,
                        backgroundSize: "48px 48px",
                    }}
                />
            </div>

            {/* ── Sticky header ─────────────────────────────────────────────── */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06] bg-[#030303]/80 backdrop-blur-2xl sticky top-0 z-20">
                {/* Church identity */}
                <div className="flex items-center gap-3">
                    <div className="relative">
                        <div className="absolute inset-0 bg-emerald-500/40 blur-md rounded-2xl" />
                        <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center relative border border-white/10 shadow-lg">
                            {member.tenant?.logo ? (
                                <Image src={member.tenant.logo} alt="Church Logo" fill className="object-cover rounded-2xl" />
                            ) : (
                                <Church className="w-4 h-4 text-white" />
                            )}
                        </div>
                    </div>
                    <div>
                        <p className="font-black text-white text-[13px] tracking-tight leading-none">
                            {member.tenant?.name || "Church"}
                        </p>
                        <div className="flex items-center gap-1.5 mt-1">
                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)] animate-pulse" />
                            <p className="text-[10px] text-emerald-400/80 font-bold uppercase tracking-widest">Community Bot</p>
                        </div>
                    </div>
                </div>

                {/* Member chip */}
                <div className="flex items-center gap-2 bg-white/[0.04] border border-white/[0.06] rounded-full px-3 py-1.5 backdrop-blur-sm">
                    <div className="w-6 h-6 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-[9px] font-black text-white shadow-sm flex-shrink-0">
                        {initials}
                    </div>
                    <div>
                        <p className="text-[11px] font-black text-white/80 leading-none">{member.firstName}</p>
                        <p className={`text-[9px] font-bold leading-none mt-0.5 ${badge.color.split(" ").find(c => c.startsWith("text-")) ?? "text-white/40"}`}>
                            {badge.label}
                        </p>
                    </div>
                </div>
            </div>

            {/* ── Chat area ─────────────────────────────────────────────────── */}
            <div className="flex-1 overflow-y-auto px-4 py-5 space-y-3 pb-10 z-10">

                {/* Bot sender row */}
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-2 mb-1">
                    <div className="w-6 h-6 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-md flex-shrink-0">
                        <Sparkles className="w-3 h-3 text-white" />
                    </div>
                    <p className="text-[9px] font-black text-white/25 uppercase tracking-[0.2em]">Community Bot · Just now</p>
                </motion.div>

                <AnimatePresence mode="popLayout">
                    {messages.slice(0, msgIndex).map((msg) => (
                        <motion.div
                            key={msg.id}
                            initial={{ opacity: 0, y: 10, scale: 0.97 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            transition={{ type: "spring", damping: 22, stiffness: 270 }}
                            className="flex flex-col"
                        >
                            {msg.type === "bot" && (
                                <div className="max-w-[88%] sm:max-w-[75%]">
                                    <div className="relative group">
                                        {/* Subtle glow behind bubble */}
                                        <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/6 to-transparent rounded-2xl rounded-tl-sm blur-sm" />
                                        <div className="relative bg-[#111]/90 border border-white/[0.07] rounded-2xl rounded-tl-sm px-4 py-3 shadow-xl backdrop-blur-md">
                                            <p className="text-[14.5px] text-white/85 leading-relaxed font-medium">
                                                {msg.text}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {msg.type === "links" && (
                                <div className="space-y-3 mt-2 w-full max-w-sm">
                                    {msg.links?.map((link, i) => (
                                        <motion.a
                                            key={i}
                                            href={link.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            initial={{ opacity: 0, x: -20, scale: 0.95 }}
                                            animate={{ opacity: 1, x: 0, scale: 1 }}
                                            transition={{ delay: i * 0.18, type: "spring", stiffness: 280, damping: 22 }}
                                            whileHover={{ scale: 1.025, y: -1 }}
                                            whileTap={{ scale: 0.97 }}
                                            className={`flex items-center gap-4 p-4 rounded-[1.25rem] bg-gradient-to-r ${link.color} shadow-xl ${link.glow} cursor-pointer border border-white/10 backdrop-blur-sm relative overflow-hidden group`}
                                        >
                                            {/* Hover shine */}
                                            <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/6 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                                            <div className="w-11 h-11 bg-black/20 rounded-xl flex items-center justify-center flex-shrink-0 shadow-inner backdrop-blur-sm border border-white/10">
                                                <IconComponent type={link.icon} className="w-5 h-5 text-white drop-shadow-md" />
                                            </div>
                                            <span className="flex-1 font-black text-white text-[14px] tracking-tight leading-snug">
                                                {link.label}
                                            </span>
                                            <div className="w-8 h-8 rounded-full bg-black/20 flex items-center justify-center border border-white/10 flex-shrink-0">
                                                <ExternalLink className="w-3.5 h-3.5 text-white/80" />
                                            </div>
                                        </motion.a>
                                    ))}
                                </div>
                            )}
                        </motion.div>
                    ))}

                    {/* Shimmer typing bubble */}
                    {isTyping && <TypingBubble />}
                </AnimatePresence>

                {/* All-done confirmation */}
                {msgIndex >= messages.length && messages.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, y: 20, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ delay: 0.45, type: "spring", damping: 18 }}
                        className="flex flex-col items-center justify-center pt-10 pb-2 gap-3"
                    >
                        <div className="relative">
                            <div className="absolute inset-0 bg-emerald-500/20 blur-xl rounded-full scale-150" />
                            <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center relative shadow-[0_0_20px_rgba(16,185,129,0.15)]">
                                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                            </div>
                        </div>
                        <div className="text-center">
                            <p className="text-[11px] font-black tracking-widest uppercase text-emerald-400/80">
                                You&apos;re all set, {member.firstName}!
                            </p>
                            <p className="text-[11px] text-white/30 font-medium mt-1">Welcome to the family 🙏</p>
                        </div>
                    </motion.div>
                )}

                <div ref={bottomRef} />
            </div>
        </div>
    );
}
