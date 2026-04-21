"use client";

import { useEffect, useState, useRef } from "react";
import { getChannels, getMessages, sendMessage, initiateCall } from "@/app/actions/communications";
import { Phone, Video, Send, MoreVertical, Image as ImageIcon, Mic, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";

export default function CommunicationsPage() {
    const [channels, setChannels] = useState<any[]>([]);
    const [activeChannel, setActiveChannel] = useState<any>(null);
    const [messages, setMessages] = useState<any[]>([]);
    const [inputText, setInputText] = useState("");
    const [isInCall, setIsInCall] = useState(false);
    const [callType, setCallType] = useState<"AUDIO" | "VIDEO">("AUDIO");

    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        loadChannels();
    }, []);

    useEffect(() => {
        if (activeChannel) {
            loadMessages(activeChannel.id);
            // Polling for demo (Real app would use Pusher/Socket.io)
            const interval = setInterval(() => loadMessages(activeChannel.id), 5000);
            return () => clearInterval(interval);
        }
    }, [activeChannel]);

    useEffect(() => {
        scrollRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const loadChannels = async () => {
        const res = await getChannels();
        setChannels(res);
        if (res.length > 0) setActiveChannel(res[0]);
    };

    const loadMessages = async (id: string) => {
        const msgs = await getMessages(id);
        setMessages(msgs);
    };

    const handleSend = async () => {
        if (!inputText.trim() || !activeChannel) return;

        const tempMsg = {
            id: Date.now().toString(),
            content: inputText,
            sender: { firstName: "Me" }, // Optimistic
            createdAt: new Date(),
            isOptimistic: true
        };

        setMessages(prev => [...prev, tempMsg]);
        setInputText("");

        await sendMessage(activeChannel.id, tempMsg.content);
        loadMessages(activeChannel.id); // Refresh for real ID
    };

    const handleCall = async (type: "AUDIO" | "VIDEO") => {
        setCallType(type);
        setIsInCall(true);
        // await initiateCall(activeChannel.id, type); // Backend record
    };

    if (isInCall) {
        return (
            <div className="fixed inset-0 bg-slate-950 z-50 flex flex-col items-center justify-between p-8 animate-in slide-in-from-bottom duration-500">
                <div className="pt-10 text-center">
                    <div className="w-32 h-32 bg-slate-800 rounded-full mx-auto mb-6 flex items-center justify-center animate-pulse border-4 border-slate-700">
                        <span className="text-4xl font-bold text-white">GC</span>
                    </div>
                    <h2 className="text-2xl font-bold text-white mb-2">{activeChannel?.name}</h2>
                    <p className="text-primary font-medium animate-pulse">Connecting {callType === "VIDEO" ? "Video" : "Audio"}...</p>
                </div>

                <div className="w-full flex justify-center gap-8 pb-10">
                    <button className="p-4 bg-slate-800 rounded-full text-white hover:bg-slate-700 transition-colors">
                        <Mic className="w-6 h-6" />
                    </button>
                    <button
                        onClick={() => setIsInCall(false)}
                        className="p-4 bg-red-600 rounded-full text-white hover:bg-red-700 transition-colors shadow-lg shadow-red-900/50 scale-110"
                    >
                        <Phone className="w-8 h-8 rotate-[135deg]" />
                    </button>
                    <button className="p-4 bg-slate-800 rounded-full text-white hover:bg-slate-700 transition-colors">
                        <Video className="w-6 h-6" />
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="h-screen flex flex-col bg-[#0b101b]">
            {/* Header */}
            <div className="p-4 pt-8 bg-slate-900/80 backdrop-blur-md border-b border-white/5 flex items-center justify-between sticky top-0 z-10">
                <div className="flex items-center gap-3">
                    <Link href="/app" className="p-2 -ml-2 text-slate-400 hover:text-white"><ArrowLeft className="w-5 h-5" /></Link>
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm">
                        {activeChannel?.name.substring(0, 2).toUpperCase() || "GC"}
                    </div>
                    <div>
                        <h1 className="font-bold text-white text-sm">{activeChannel?.name || "Loading..."}</h1>
                        <p className="text-[10px] text-emerald-400 flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse text-white" /> Online
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <button onClick={() => handleCall("AUDIO")} className="p-2.5 bg-primary/10 text-primary rounded-full hover:bg-primary/90 hover:text-primary-foreground transition-colors">
                        <Phone className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleCall("VIDEO")} className="p-2.5 bg-primary/10 text-primary rounded-full hover:bg-primary/90 hover:text-primary-foreground transition-colors">
                        <Video className="w-4 h-4" />
                    </button>
                </div>
            </div>

            {/* Chat Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.length === 0 && (
                    <div className="text-center py-20 opacity-30">
                        <p>No messages yet. Start the conversation!</p>
                    </div>
                )}
                {messages.map((msg, i) => {
                    const isMe = msg.sender.firstName === "Me"; // Simple check
                    return (
                        <div key={msg.id || i} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                            <div className={`max-w-[80%] rounded-2xl p-3 px-4 ${isMe ? "bg-primary text-primary-foreground rounded-tr-none" : "bg-slate-800 text-slate-200 rounded-tl-none"}`}>
                                {!isMe && <p className="text-[10px] text-slate-400 font-bold mb-1">{msg.sender.firstName}</p>}
                                <p className="text-sm">{msg.content}</p>
                            </div>
                        </div>
                    );
                })}
                <div ref={scrollRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 pb-8 bg-slate-900 border-t border-white/5">
                <div className="flex items-center gap-2 bg-slate-950 p-1.5 rounded-full border border-slate-800 focus-within:border-indigo-500/50 transition-colors">
                    <button className="p-2.5 text-slate-400 hover:text-white transition-colors rounded-full hover:bg-white/5">
                        <ImageIcon className="w-5 h-5" />
                    </button>
                    <input
                        className="flex-1 bg-transparent border-none outline-none text-white text-sm px-2 placeholder:text-slate-600"
                        placeholder="Type a message..."
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleSend()}
                    />
                    <button
                        onClick={handleSend}
                        className={`p-2.5 rounded-full text-white transition-all ${inputText.trim() ? "bg-primary shadow-lg shadow-indigo-600/20" : "bg-slate-800 text-slate-500"}`}
                    >
                        <Send className="w-4 h-4" />
                    </button>
                </div>
            </div>
        </div>
    );
}
