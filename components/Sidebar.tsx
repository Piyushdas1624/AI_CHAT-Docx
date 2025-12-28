"use client";
import React, { useState, useEffect } from 'react';
import {
    FileText,
    Plus,
    Search,
    Clock,
    Hash,
    Type,
    Trash2,
    MoreVertical
} from 'lucide-react';
import clsx from 'clsx';

export interface Note {
    id: string;
    title: string;
    content: string;
    createdAt: Date;
    updatedAt: Date;
}

interface SidebarProps {
    notes: Note[];
    activeNoteId: string | null;
    onSelectNote: (id: string) => void;
    onNewNote: () => void;
    onDeleteNote: (id: string) => void;
    currentContent: string;
}

// Calculate statistics
const calculateStats = (content: string) => {
    const text = content.trim();
    const words = text ? text.split(/\s+/).filter(w => w.length > 0).length : 0;
    const characters = text.length;
    const readingTime = Math.max(1, Math.ceil(words / 200)); // 200 wpm average
    return { words, characters, readingTime };
};

export function Sidebar({
    notes,
    activeNoteId,
    onSelectNote,
    onNewNote,
    onDeleteNote,
    currentContent
}: SidebarProps) {
    const [searchQuery, setSearchQuery] = useState('');
    const [isCollapsed, setIsCollapsed] = useState(false);

    const stats = calculateStats(currentContent);

    const filteredNotes = notes.filter(note =>
        note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        note.content.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (isCollapsed) {
        return (
            <div className="w-16 bg-slate-900 border-r border-slate-700 flex flex-col items-center py-4 gap-4">
                <button
                    onClick={() => setIsCollapsed(false)}
                    className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                >
                    <FileText size={20} />
                </button>
                <button
                    onClick={onNewNote}
                    className="p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                >
                    <Plus size={20} />
                </button>
            </div>
        );
    }

    return (
        <div className="w-64 bg-slate-900 border-r border-slate-700 flex flex-col h-full">
            {/* Header */}
            <div className="p-4 border-b border-slate-700">
                <button
                    onClick={onNewNote}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors shadow-lg shadow-blue-600/20"
                >
                    <Plus size={18} />
                    <span>New Note</span>
                </button>
            </div>

            {/* Statistics */}
            <div className="p-4 border-b border-slate-700">
                <div className="flex items-center gap-2 text-slate-400 text-xs font-semibold uppercase tracking-wider mb-3">
                    <Hash size={12} />
                    <span>Statistics</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                    <div className="bg-slate-800/50 rounded-lg p-2 text-center">
                        <div className="text-lg font-bold text-white">{stats.words}</div>
                        <div className="text-[10px] text-slate-500 uppercase">Words</div>
                    </div>
                    <div className="bg-slate-800/50 rounded-lg p-2 text-center">
                        <div className="text-lg font-bold text-white">{stats.characters}</div>
                        <div className="text-[10px] text-slate-500 uppercase">Chars</div>
                    </div>
                    <div className="bg-slate-800/50 rounded-lg p-2 text-center">
                        <div className="text-lg font-bold text-white">&lt; {stats.readingTime}</div>
                        <div className="text-[10px] text-slate-500 uppercase">min</div>
                    </div>
                </div>
            </div>

            {/* Notes Section */}
            <div className="flex-1 flex flex-col min-h-0">
                <div className="p-4 pb-2">
                    <div className="flex items-center gap-2 text-slate-400 text-xs font-semibold uppercase tracking-wider mb-2">
                        <FileText size={12} />
                        <span>Notes</span>
                        <span className="ml-auto bg-slate-700 text-slate-300 px-1.5 py-0.5 rounded text-[10px]">
                            {notes.length}
                        </span>
                    </div>

                    {/* Search */}
                    <div className="relative">
                        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                        <input
                            type="text"
                            placeholder="Search notes..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500"
                        />
                    </div>
                </div>

                {/* Notes List */}
                <div className="flex-1 overflow-y-auto px-2 pb-4">
                    <div className="text-xs text-slate-500 uppercase tracking-wider px-2 py-2 font-medium">
                        All Notes
                    </div>
                    {filteredNotes.length === 0 ? (
                        <div className="px-2 py-4 text-center text-slate-500 text-sm">
                            No notes found
                        </div>
                    ) : (
                        filteredNotes.map(note => (
                            <div
                                key={note.id}
                                onClick={() => onSelectNote(note.id)}
                                className={clsx(
                                    "group px-3 py-2.5 rounded-lg cursor-pointer transition-all mb-1",
                                    activeNoteId === note.id
                                        ? "bg-blue-600/20 border border-blue-500/30"
                                        : "hover:bg-slate-800 border border-transparent"
                                )}
                            >
                                <div className="flex items-start justify-between gap-2">
                                    <div className="flex-1 min-w-0">
                                        <div className={clsx(
                                            "font-medium text-sm truncate",
                                            activeNoteId === note.id ? "text-blue-300" : "text-slate-200"
                                        )}>
                                            {note.title || "Untitled Note"}
                                        </div>
                                        <div className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                                            <Clock size={10} />
                                            {formatTimeAgo(note.updatedAt)}
                                        </div>
                                    </div>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onDeleteNote(note.id);
                                        }}
                                        className="opacity-0 group-hover:opacity-100 p-1 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded transition-all"
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}

function formatTimeAgo(date: Date): string {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
}
