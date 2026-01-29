"use client";

import { useEffect, useState, useRef } from "react";
import { getChannels, getMessages, postMessage, startCall, endCall, getActiveCall } from "@/app/actions/community";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Send, Hash, Lock, ChevronLeft, Loader2, Phone, Video, X, Maximize2, Minimize2, MessageSquare } from "lucide-react";
import { format } from "date-fns";

export default function CommunityPage() {
    const [channels, setChannels] = useState<any[]>([]);
    const [activeChannel, setActiveChannel] = useState<any>(null);
    const [messages, setMessages] = useState<any[]>([]);
    const [newMessage, setNewMessage] = useState("");
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);

    // Call State
    const [activeCall, setActiveCall] = useState<any>(null);
    const [isJoiningCall, setIsJoiningCall] = useState(false);
    const [showCallWindow, setShowCallWindow] = useState(false);

    // Mock User ID for demo - in real app would come from session
    const MOCK_USER_ID = "demo-user-id";
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        loadChannels();
    }, []);

    // Track previous messages length to only scroll on new items
    const prevMessagesLength = useRef(0);

    useEffect(() => {
        // Only scroll if we have NEW messages or switched channels
        if (messages.length > prevMessagesLength.current) {
            messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
        }
        prevMessagesLength.current = messages.length;
    }, [messages.length, activeChannel?.id]);

    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (activeChannel) {
            const poll = async () => {
                const msgs = await getMessages(activeChannel.id);
                // Simple equality check to avoid re-renders if no new data
                setMessages(prev => {
                    if (prev.length === msgs.length && prev[prev.length - 1]?.id === msgs[msgs.length - 1]?.id) {
                        return prev;
                    }
                    return msgs;
                });

                const call = await getActiveCall(activeChannel.id);
                setActiveCall(call);
            };

            poll();
            interval = setInterval(poll, 3000);
        }
        return () => clearInterval(interval);
    }, [activeChannel]);

    const loadChannels = async () => {
        const res = await getChannels(MOCK_USER_ID);
        setChannels(res);
        if (res.length > 0) {
            handleChannelSelect(res[0]);
        } else {
            setLoading(false);
        }
    };

    const handleChannelSelect = async (channel: any) => {
        setActiveChannel(channel);
        setLoading(true);
        const msgs = await getMessages(channel.id);
        const call = await getActiveCall(channel.id);
        setMessages(msgs);
        setActiveCall(call);
        setLoading(false);
        setShowCallWindow(!!call); // Auto-show if call exists? Maybe not.
    };

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMessage.trim() || !activeChannel) return;

        setSending(true);
        // Optimistic update
        const tempMsg = {
            id: "temp-" + Date.now(),
            content: newMessage,
            createdAt: new Date(),
            sender: { firstName: "You", lastName: "", id: MOCK_USER_ID }
        };
        setMessages(prev => [...prev, tempMsg]);
        setNewMessage("");

        await postMessage(activeChannel.id, MOCK_USER_ID, tempMsg.content);
        setSending(false);
    };

    const handleStartCall = async () => {
        if (!activeChannel) return;
        setIsJoiningCall(true);
        const res = await startCall(activeChannel.id, MOCK_USER_ID);
        if (res.success) {
            setShowCallWindow(true);
            const call = await getActiveCall(activeChannel.id);
            setActiveCall(call);
        }
        setIsJoiningCall(false);
    }

    const handleJoinCall = () => {
        setShowCallWindow(true);
    }

    const handleLeaveCall = () => {
        setShowCallWindow(false);
        // Optional: If initiator, maybe end call? For now just close window locally.
    }

    const handleEndCall = async () => {
        if (!activeChannel) return;
        if (confirm("End the call for everyone?")) {
            await endCall(activeChannel.id);
            setShowCallWindow(false);
            setActiveCall(null);
        }
    }

    return (
        <div className="flex flex-col h-[100dvh] bg-[#0f172a] overflow-hidden">
            {/* Header */}
            <div className="flex-none p-4 border-b border-slate-800 flex items-center justify-between bg-[#0f172a] z-20 shadow-sm">
                <div className="flex items-center gap-2">
                    <h1 className="text-xl font-bold text-white tracking-tight">Community</h1>
                    {activeChannel && (
                        <span className="text-slate-400 text-sm flex items-center gap-1 font-medium bg-slate-900 px-2 py-0.5 rounded-md">
                            <Hash className="w-3 h-3" /> {activeChannel.name}
                        </span>
                    )}
                </div>

                {/* Call Actions - More Prominent */}
                {activeChannel && (
                    <div className="flex items-center gap-2">
                        {activeCall ? (
                            <button
                                onClick={handleJoinCall}
                                className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-full animate-pulse shadow-[0_0_20px_rgba(16,185,129,0.4)]"
                            >
                                <Video className="w-4 h-4" />
                                <span className="hidden sm:inline">Join Live Call</span>
                                <span className="sm:hidden">Join</span>
                            </button>
                        ) : (
                            <button
                                onClick={handleStartCall}
                                disabled={isJoiningCall}
                                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white hover:text-white text-xs font-bold rounded-full transition-all shadow-lg shadow-indigo-900/20 active:scale-95"
                            >
                                {isJoiningCall ? <Loader2 className="w-4 h-4 animate-spin" /> : <Phone className="w-4 h-4" />}
                                <span className="hidden sm:inline">Start Call</span>
                                <span className="sm:hidden">Call</span>
                            </button>
                        )}
                    </div>
                )}
            </div>

            {/* Channels List */}
            <div className="flex-none px-4 py-3 flex gap-3 overflow-x-auto scrollbar-hide border-b border-white/5 bg-[#0f172a]">
                {channels.map(channel => (
                    <button
                        key={channel.id}
                        onClick={() => handleChannelSelect(channel)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-all border ${activeChannel?.id === channel.id
                            ? "bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-900/20"
                            : "bg-slate-900 text-slate-400 border-slate-800 hover:border-slate-700 hover:text-white"
                            }`}
                    >
                        {channel.type === "PRIVATE" ? <Lock className="w-3 h-3" /> : <Hash className="w-3 h-3" />}
                        {channel.name}
                    </button>
                ))}
            </div>

            {/* Video Call Window (Overlay - FIXED to cover everything) */}
            {showCallWindow && activeChannel && (
                <div className="fixed inset-0 z-[100] bg-black flex flex-col animate-in slide-in-from-bottom duration-300">
                    <div className="p-4 bg-slate-900 flex items-center justify-between border-b border-slate-800 safe-area-top">
                        <div className="flex items-center gap-3 text-white font-bold">
                            <div className="w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(239,68,68,0.5)]" />
                            <span>{activeChannel.name}</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <button onClick={handleLeaveCall} className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-xs rounded-full font-bold transition-colors">
                                Minimize
                            </button>
                            <button onClick={handleEndCall} className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-full transition-colors" title="End Call">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                    <div className="flex-1 bg-slate-950 relative">
                        <iframe
                            src={`https://meet.jit.si/lumina-cms-${activeChannel.id}#config.prejoinPageEnabled=false&interfaceConfig.TOOLBAR_BUTTONS=['microphone','camera','closedcaptions','desktop','fullscreen','fodeviceselection','hangup','profile','chat','recording','livestreaming','etherpad','sharedvideo','shareaudio','settings','raisehand','videoquality','filmstrip','invite','feedback','stats','shortcuts','tileview','videobackgroundblur','download','help','mute-everyone']`}
                            className="w-full h-full border-none"
                            allow="camera; microphone; fullscreen; display-capture; autoplay"
                        />
                    </div>
                </div>
            )}

            {/* Chat Area (Grow to fill space) */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 scroll-smooth bg-[#0f172a]">
                {loading ? (
                    <div className="flex justify-center p-8"><Loader2 className="w-6 h-6 animate-spin text-indigo-500" /></div>
                ) : messages.length === 0 ? (
                    <div className="text-center text-slate-400 py-20 flex flex-col items-center">
                        <div className="w-16 h-16 bg-slate-800/50 rounded-full flex items-center justify-center mb-4">
                            <MessageSquare className="w-8 h-8 opacity-50" />
                        </div>
                        <p>No messages yet.</p>
                        <p className="text-sm opacity-60">Be the first to say hello!</p>
                    </div>
                ) : (
                    messages.map((msg) => {
                        const isMe = msg.sender?.id === MOCK_USER_ID;
                        return (
                            <div key={msg.id} className={`flex gap-3 ${isMe ? "flex-row-reverse" : ""}`}>
                                {!isMe && (
                                    <Avatar className="w-8 h-8 border-2 border-slate-800 shadow-sm">
                                        <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-purple-500 text-[10px] text-white font-bold">
                                            {msg.sender?.firstName?.[0]}
                                        </AvatarFallback>
                                    </Avatar>
                                )}
                                <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm ${isMe
                                    ? "bg-indigo-600 text-white rounded-br-none"
                                    : "bg-slate-800 text-slate-200 rounded-bl-none border border-slate-700"
                                    }`}>
                                    {!isMe && <p className="text-[10px] font-bold text-indigo-400 mb-1">{msg.sender?.firstName}</p>}
                                    {msg.content}
                                    <p className={`text-[9px] mt-1 text-right ${isMe ? "text-indigo-200" : "text-slate-400"}`}>{format(new Date(msg.createdAt), "h:mm a")}</p>
                                </div>
                            </div>
                        );
                    })
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Area (Sticky Footer) */}
            <div className="flex-none p-4 pb-24 lg:pb-4 bg-[#0f172a] border-t border-slate-800">
                <form onSubmit={handleSend} className="relative max-w-4xl mx-auto">
                    <input
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder={`Message #${activeChannel?.name || "chat"}...`}
                        className="w-full bg-slate-900 border border-slate-800 rounded-full pl-5 pr-12 py-3.5 text-sm text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all placeholder:text-slate-600 shadow-lg"
                    />
                    <button
                        type="submit"
                        disabled={!newMessage.trim() || sending}
                        className="absolute right-1.5 top-1.5 p-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full transition-all disabled:opacity-50 disabled:bg-slate-800 disabled:text-slate-600 hover:scale-105 active:scale-95"
                    >
                        {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                    </button>
                </form>
            </div>
        </div>
    );
}
