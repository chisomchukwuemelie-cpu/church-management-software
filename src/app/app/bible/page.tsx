"use client";

import { useState } from "react";
import { BookOpen, ChevronLeft, ChevronRight, Share, Settings } from "lucide-react";

export default function BiblePage() {
    const [chapter, setChapter] = useState(1);

    return (
        <div className="flex flex-col h-screen max-h-screen">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-slate-800 bg-[#020617] sticky top-0 z-10">
                <h1 className="text-lg font-bold text-white flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-emerald-500" />
                    Hebrews {chapter}
                </h1>
                <div className="flex gap-2">
                    <button className="p-2 text-slate-400 hover:text-white bg-slate-800 rounded-lg">
                        <Settings className="w-4 h-4" />
                    </button>
                    <button className="p-2 text-slate-400 hover:text-white bg-slate-800 rounded-lg">
                        <Share className="w-4 h-4" />
                    </button>
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6 scrollbar-hide">
                <div className="max-w-2xl mx-auto">
                    <h2 className="text-3xl font-serif font-bold text-white mb-6 text-center">Faith in Action</h2>

                    <div className="space-y-4 text-lg text-slate-300 leading-relaxed font-serif">
                        <p><sup className="text-xs text-slate-500 font-sans mr-1">1</sup>Now faith is confidence in what we hope for and assurance about what we do not see.</p>
                        <p><sup className="text-xs text-slate-500 font-sans mr-1">2</sup>This is what the ancients were commended for.</p>
                        <p><sup className="text-xs text-slate-500 font-sans mr-1">3</sup>By faith we understand that the universe was formed at God’s command, so that what is seen was not made out of what was visible.</p>
                        <p><sup className="text-xs text-slate-500 font-sans mr-1">4</sup>By faith Abel brought God a better offering than Cain did. By faith he was commended as righteous, when God spoke well of his offerings. And by faith Abel still speaks, even though he is dead.</p>
                        <p><sup className="text-xs text-slate-500 font-sans mr-1">5</sup>By faith Enoch was taken from this life, so that he did not experience death: “He could not be found, because God had taken him away.” For before he was taken, he was commended as one who pleased God.</p>
                        <p><sup className="text-xs text-slate-500 font-sans mr-1">6</sup>And without faith it is impossible to please God, because anyone who comes to him must believe that he exists and that he rewards those who earnestly seek him.</p>
                    </div>

                    <div className="flex justify-between mt-12 mb-20 text-sm font-medium text-indigo-400">
                        <button
                            disabled={chapter <= 1}
                            onClick={() => setChapter(c => c - 1)}
                            className="flex items-center gap-1 disabled:opacity-50 hover:text-white"
                        >
                            <ChevronLeft className="w-4 h-4" /> Previous
                        </button>
                        <button
                            onClick={() => setChapter(c => c + 1)}
                            className="flex items-center gap-1 hover:text-white"
                        >
                            Next <ChevronRight className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
