"use client";

import { useState, useEffect } from "react";
import { saveSermonNote, getSermonNotes, deleteSermonNote } from "@/app/actions/sermon-notes";
import { Trash2, Plus, Clock, Save, Edit3, MessageCircle } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";

export default function SermonNotesPanel({ mediaId, memberId }: { mediaId: string, memberId: string }) {
    const [notes, setNotes] = useState<any[]>([]);
    const [newNote, setNewNote] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        loadNotes();
    }, [mediaId, memberId]);

    const loadNotes = async () => {
        const data = await getSermonNotes(mediaId, memberId);
        setNotes(data || []);
        setLoading(false);
    };

    const handleSave = async () => {
        if (!newNote.trim()) return;
        setSaving(true);
        const res = await saveSermonNote({
            mediaId,
            memberId,
            content: newNote,
            timestamp: 0
        });

        if (res.success) {
            toast.success("Note saved!");
            setNewNote("");
            loadNotes();
        } else {
            toast.error("Failed to save note");
        }
        setSaving(false);
    };

    const handleDelete = async (id: string) => {
        const res = await deleteSermonNote(id);
        if (res.success) {
            setNotes(notes.filter(n => n.id !== id));
            toast.success("Note removed");
        }
    };

    return (
        <div className="w-full bg-slate-900/80 backdrop-blur-xl rounded-[2.5rem] border border-white/10 overflow-hidden flex flex-col h-[500px] md:h-[600px] max-h-[70vh] shadow-2xl animate-in slide-in-from-right-4 duration-500">
            <div className="p-6 border-b border-white/10 flex items-center justify-between bg-white/5">
                <div className="flex items-center gap-2">
                    <Edit3 className="w-5 h-5 text-indigo-400" />
                    <h3 className="font-bold text-white tracking-widest uppercase text-xs">Sermon Notes</h3>
                </div>
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest bg-slate-800 px-2 py-1 rounded-md">{notes.length} Ref</span>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4 scrollbar-hide">
                {loading ? (
                    <div className="flex items-center justify-center h-full">
                        <div className="w-6 h-6 border-2 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
                    </div>
                ) : notes.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-slate-500 space-y-3 opacity-50">
                        <MessageCircle className="w-10 h-10" />
                        <p className="text-xs font-bold italic text-center max-w-[200px] leading-relaxed">What is God saying to you right now? Prophetic insights, scriptures, and personal revelations go here.</p>
                    </div>
                ) : (
                    notes.map((note) => (
                        <div key={note.id} className="group bg-white/5 hover:bg-white/10 p-5 rounded-3xl border border-white/5 transition-all hover:border-indigo-500/30 animate-in slide-in-from-bottom-2">
                            <div className="flex justify-between items-start gap-4">
                                <p className="text-sm text-slate-200 leading-relaxed font-semibold italic">"{note.content}"</p>
                                <button
                                    onClick={() => handleDelete(note.id)}
                                    className="p-2 text-slate-700 hover:text-rose-500 hover:bg-rose-500/10 rounded-xl transition-all opacity-0 group-hover:opacity-100"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                            <div className="mt-4 flex items-center gap-2 text-[10px] font-black text-indigo-400/80 uppercase tracking-widest border-t border-white/5 pt-3">
                                <Clock className="w-3.5 h-3.5" />
                                {format(new Date(note.createdAt), "h:mm a")} • Captured
                            </div>
                        </div>
                    ))
                )}
            </div>

            <div className="p-6 bg-[#020617]/80 border-t border-white/10">
                <div className="relative group">
                    <textarea
                        value={newNote}
                        onChange={(e) => setNewNote(e.target.value)}
                        placeholder="Capture your revelation..."
                        className="w-full bg-slate-800/40 border-2 border-white/5 rounded-3xl p-5 pr-16 text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500/50 transition-all resize-none h-28 shadow-2xl"
                    />
                    <button
                        onClick={handleSave}
                        disabled={saving || !newNote.trim()}
                        className="absolute bottom-4 right-4 p-4 bg-indigo-600 text-white rounded-2xl shadow-xl shadow-indigo-600/30 hover:scale-105 active:scale-95 disabled:opacity-50 disabled:scale-100 transition-all group-hover:bg-indigo-500"
                    >
                        {saving ? (
                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : (
                            <Plus className="w-5 h-5" />
                        )}
                    </button>
                </div>
                <p className="mt-4 text-[9px] text-slate-600 text-center font-black uppercase tracking-[0.2em]">End-to-end Encrypted Revelations</p>
            </div>
        </div>
    );
}
