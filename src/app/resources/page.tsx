"use client";

import { useState } from "react";
import { BookOpen, Search, Download, FileText, Image as ImageIcon, Video, FolderOpen, ArrowRight } from "lucide-react";

export default function ResourceLibraryPage() {
    const [filter, setFilter] = useState("ALL");

    const resources = [
        { id: 1, title: "Volunteer Handbook 2024", type: "PDF", category: "Documents", size: "2.4 MB", date: "Jan 15, 2024", downloads: 124 },
        { id: 2, title: "Sunday Service Flow Template", type: "DOCX", category: "Templates", size: "156 KB", date: "Feb 02, 2024", downloads: 45 },
        { id: 3, title: "Brand Assets & Logos", type: "ZIP", category: "Media", size: "45.2 MB", date: "Jan 10, 2024", downloads: 89 },
        { id: 4, title: "Small Group Discussion Guide", type: "PDF", category: "Documents", size: "1.1 MB", date: "Mar 12, 2024", downloads: 230 },
        { id: 5, title: "Baptism Certificate Template", type: "DOCX", category: "Templates", size: "85 KB", date: "Apr 05, 2024", downloads: 12 },
        { id: 6, title: "Social Media Graphics Pack", type: "ZIP", category: "Media", size: "128 MB", date: "May 20, 2024", downloads: 67 },
    ];

    const filteredResources = filter === "ALL" ? resources : resources.filter(r => r.category.toUpperCase() === filter);

    return (
        <div className="p-6 space-y-6 h-screen overflow-y-auto pb-20">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-white flex items-center gap-3">
                        <BookOpen className="w-8 h-8 text-amber-500" />
                        Resource Library
                    </h1>
                    <p className="text-slate-400 text-sm mt-1">Access documents, templates, and media assets.</p>
                </div>
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                        type="text"
                        placeholder="Search resources..."
                        className="bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-sm text-white focus:outline-none focus:border-indigo-500 w-full md:w-64"
                    />
                </div>
            </div>

            {/* Filters */}
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                {["ALL", "DOCUMENTS", "TEMPLATES", "MEDIA"].map(f => (
                    <button
                        key={f}
                        onClick={() => setFilter(f)}
                        className={`px-4 py-1.5 rounded-full text-xs font-bold transition-colors ${filter === f ? "bg-amber-500 text-slate-900" : "bg-slate-900 border border-slate-800 text-slate-400 hover:text-white"}`}
                    >
                        {f}
                    </button>
                ))}
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredResources.map(resource => (
                    <div key={resource.id} className="bg-slate-900/50 border border-slate-800 p-4 rounded-xl hover:bg-slate-800/80 transition-all group flex flex-col justify-between">
                        <div>
                            <div className="flex justify-between items-start mb-3">
                                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${resource.type === "PDF" ? "bg-red-500/10 text-red-500" :
                                        resource.type === "DOCX" ? "bg-blue-500/10 text-blue-500" :
                                            "bg-yellow-500/10 text-yellow-500"
                                    }`}>
                                    {resource.type === "PDF" ? <FileText className="w-5 h-5" /> :
                                        resource.type === "DOCX" ? <FileText className="w-5 h-5" /> :
                                            <FolderOpen className="w-5 h-5" />}
                                </div>
                                <span className="text-[10px] font-bold text-slate-500 bg-slate-950 px-2 py-1 rounded-md">{resource.type}</span>
                            </div>
                            <h3 className="font-bold text-white text-lg leading-tight mb-1 group-hover:text-indigo-400 transition-colors">{resource.title}</h3>
                            <p className="text-xs text-slate-500">{resource.category} • {resource.date}</p>
                        </div>

                        <div className="mt-6 pt-4 border-t border-slate-800 flex items-center justify-between">
                            <span className="text-xs font-medium text-slate-500">{resource.size}</span>
                            <button className="flex items-center gap-2 text-xs font-bold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-lg transition-colors">
                                <Download className="w-3 h-3" /> Download
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {/* Upload Call to Action (Mock) */}
            <div className="mt-8 p-6 rounded-2xl border border-dashed border-slate-700 bg-slate-900/30 flex flex-col items-center justify-center text-center">
                <div className="w-12 h-12 bg-slate-800 rounded-full flex items-center justify-center mb-3">
                    <FolderOpen className="w-5 h-5 text-slate-400" />
                </div>
                <h3 className="text-white font-bold">Admin Upload</h3>
                <p className="text-slate-500 text-sm mb-4">Drag and drop files here to add to the library.</p>
                <button className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-lg transition-colors">
                    Upload New Resource
                </button>
            </div>
        </div>
    );
}
