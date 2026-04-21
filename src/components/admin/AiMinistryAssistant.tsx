"use client";

import { useState } from "react";
import { Bot, Sparkles, Send, User } from "lucide-react";

interface AiMinistryAssistantProps {
    insights: { type: 'success' | 'warning' | 'strategy'; text: string }[];
    demographics: { men: number; women: number };
}

export default function AiMinistryAssistant({ insights, demographics }: AiMinistryAssistantProps) {
    const [messages, setMessages] = useState<{ role: 'ai' | 'user'; text: string }[]>([
        { role: 'ai', text: "Hello! I'm your Ministry Assistant. I've analyzed your January attendance. How can I help you grow today?" }
    ]);
    const [input, setInput] = useState("");

    const handleSend = () => {
        if (!input.trim()) return;
        const userMsg = input;
        setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
        setInput("");

        // Simple mock AI logic
        setTimeout(() => {
            let reply = "That's a great question. Based on current trends...";
            if (userMsg.toLowerCase().includes("grow") || userMsg.toLowerCase().includes("strategy")) {
                reply = (insights && insights.length > 0) ? `Here is a strategy for you: ${insights[0].text}` : "Focus on consistent follow-up with your first-timers.";
            } else if (userMsg.toLowerCase().includes("men")) {
                reply = `You have ${demographics.men} men attending on average. Consider organizing a Men's Breakfast to boost engagement.`;
            } else {
                reply = "I recommend checking the Reports tab for a deeper dive into that specific metric.";
            }
            setMessages(prev => [...prev, { role: 'ai', text: reply }]);
        }, 800);
    };

    return (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm flex flex-col h-[400px]">
            <div className="p-4 border-b border-slate-100 flex items-center gap-2 bg-slate-50 rounded-t-2xl">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-primary-foreground">
                    <Bot className="w-5 h-5" />
                </div>
                <div>
                    <h3 className="font-bold text-foreground text-sm">Ministry AI</h3>
                    <p className="text-xs text-slate-500">Online • Data-driven</p>
                </div>
            </div>

            <div className="flex-1 p-4 overflow-y-auto space-y-4">
                {messages.map((msg, idx) => (
                    <div key={idx} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${msg.role === 'ai' ? 'bg-indigo-100 text-primary' : 'bg-slate-200 text-slate-600'}`}>
                            {msg.role === 'ai' ? <Sparkles className="w-4 h-4" /> : <User className="w-4 h-4" />}
                        </div>
                        <div className={`p-3 rounded-2xl text-sm max-w-[80%] ${msg.role === 'ai' ? 'bg-indigo-50 text-foreground rounded-tl-none' : 'bg-slate-800 text-white rounded-tr-none'}`}>
                            {msg.text}
                        </div>
                    </div>
                ))}
            </div>

            <div className="p-3 border-t border-slate-100">
                <div className="flex gap-2">
                    <input
                        className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                        placeholder="Ask for growth tips..."
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                    />
                    <button
                        onClick={handleSend}
                        className="p-2 bg-primary text-primary-foreground rounded-xl hover:bg-primary/90 transition-colors"
                    >
                        <Send className="w-4 h-4" />
                    </button>
                </div>
            </div>
        </div>
    );
}
