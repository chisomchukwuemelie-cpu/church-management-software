"use client";

import { useEffect, useState } from "react";
import { getDiscipleshipPipeline, updateDiscipleshipStage, DiscipleshipMember } from "@/app/actions/discipleship";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";
import { GripVertical, Users, GraduationCap, Link2, Sparkles, Crown } from "lucide-react";

const STAGES = [
    { id: "VISITOR", label: "First Timer", icon: Users, color: "bg-slate-100 text-slate-700" },
    { id: "CONVERT", label: "New Convert", icon: Sparkles, color: "bg-blue-100 text-blue-700" },
    { id: "FOUNDATION", label: "Foundation Class", icon: GraduationCap, color: "bg-indigo-100 text-indigo-700" },
    { id: "BAPTISM", label: "Baptism", icon: Link2, color: "bg-sky-100 text-sky-700" },
    { id: "WORKER", label: "Worker", icon: Users, color: "bg-emerald-100 text-emerald-700" },
    { id: "LEADER", label: "Leader", icon: Crown, color: "bg-amber-100 text-amber-700" },
];

export default function DiscipleshipBoard() {
    const [pipeline, setPipeline] = useState<Record<string, DiscipleshipMember[]>>({});
    const [loading, setLoading] = useState(true);

    const loadPipeline = async () => {
        setLoading(true);
        const data = await getDiscipleshipPipeline();
        setPipeline(data);
        setLoading(false);
    };

    useEffect(() => {
        loadPipeline();
    }, []);

    const handleDragStart = (e: React.DragEvent, memberId: string, currentStage: string) => {
        e.dataTransfer.setData("memberId", memberId);
        e.dataTransfer.setData("currentStage", currentStage);
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault(); // Allows dropping
    };

    const handleDrop = async (e: React.DragEvent, newStage: string) => {
        const memberId = e.dataTransfer.getData("memberId");
        const currentStage = e.dataTransfer.getData("currentStage");

        if (!memberId || currentStage === newStage) return;

        // Optimistic UI Update
        const memberToMove = pipeline[currentStage].find(m => m.id === memberId);
        if (!memberToMove) return;

        setPipeline(prev => {
            const currentLane = prev[currentStage].filter(m => m.id !== memberId);
            const newLane = [...(prev[newStage] || []), memberToMove];
            return { ...prev, [currentStage]: currentLane, [newStage]: newLane };
        });

        // Server Update
        const res = await updateDiscipleshipStage(memberId, newStage);
        if (res.success) {
            toast.success(`Moved ${memberToMove.name} to ${STAGES.find(s => s.id === newStage)?.label}`);
        } else {
            toast.error("Failed to move member.");
            loadPipeline(); // Revert
        }
    };

    if (loading) return <div className="p-8 text-center text-slate-500 font-bold uppercase tracking-widest text-[10px]">Loading Discipleship Engine...</div>;

    return (
        <div className="flex gap-4 overflow-x-auto pb-4 snap-x">
            {STAGES.map(stage => {
                const laneMembers = pipeline[stage.id] || [];
                
                return (
                    <div 
                        key={stage.id} 
                        className="flex-shrink-0 w-80 bg-slate-50/50 rounded-[2rem] border border-slate-200 p-4 flex flex-col snap-start"
                        onDragOver={handleDragOver}
                        onDrop={(e) => handleDrop(e, stage.id)}
                    >
                        <div className="flex justify-between items-center mb-4 px-2">
                            <div className="flex items-center gap-2">
                                <div className={`p-2 rounded-xl ${stage.color}`}>
                                    <stage.icon className="w-4 h-4" />
                                </div>
                                <h3 className="font-bold text-slate-800 text-sm">{stage.label}</h3>
                            </div>
                            <span className="text-xs font-black text-slate-400 bg-white px-2 py-1 rounded-full shadow-sm">{laneMembers.length}</span>
                        </div>

                        <div className="flex-1 overflow-y-auto space-y-3 min-h-[300px]">
                            {laneMembers.map(member => (
                                <div 
                                    key={member.id} 
                                    className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 cursor-grab active:cursor-grabbing hover:shadow-md transition-all group flex items-start gap-3"
                                    draggable
                                    onDragStart={(e) => handleDragStart(e, member.id, stage.id)}
                                >
                                    <GripVertical className="w-4 h-4 text-slate-300 mt-0.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                                    <div>
                                        <h4 className="font-bold text-sm text-slate-800">{member.name}</h4>
                                        <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mt-1">Joined {formatDistanceToNow(new Date(member.joinedAt))} ago</p>
                                    </div>
                                </div>
                            ))}
                            {laneMembers.length === 0 && (
                                <div className="h-full border-2 border-dashed border-slate-200 rounded-2xl flex items-center justify-center m-2 text-slate-400 text-[10px] font-black uppercase tracking-widest p-4 text-center">
                                    Drop Members Here
                                </div>
                            )}
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
