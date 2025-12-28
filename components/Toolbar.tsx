"use client";
import React, { useState, useRef, useEffect } from 'react';
import {
    Download,
    Copy,
    Settings,
    Check,
    FileText,
    Printer,
    FileType,
    FileSpreadsheet,
    FileCode,
    FileDown,
    Moon,
    Sun,
    ChevronDown,
    Zap,
    AlertCircle,
    Info
} from 'lucide-react';
import { PandocStatus } from './SettingsPanel';

interface ToolbarProps {
    onCopy: () => void;
    onExportDocx: () => void;

    onExportExcel: () => void;
    onExportHtml: () => void;
    onExportText: () => void;
    onExportMarkdown: () => void;
    onPrint: () => void;
    isDarkMode?: boolean;
    onToggleDarkMode?: () => void;
    onOpenSettings?: () => void;
    onOpenCompatibility?: () => void;
    pandocStatus?: PandocStatus | null;
}

export function Toolbar({
    onCopy,
    onExportDocx,

    onExportExcel,
    onExportHtml,
    onExportText,
    onExportMarkdown,
    onPrint,
    isDarkMode,
    onToggleDarkMode,
    onOpenSettings,
    onOpenCompatibility,
    pandocStatus
}: ToolbarProps) {
    const [showExportMenu, setShowExportMenu] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    // Close menu when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setShowExportMenu(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleExport = (exportFn: () => void) => {
        setShowExportMenu(false);
        exportFn();
    };

    return (
        <nav className="h-14 border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 flex items-center justify-between px-4 md:px-6 sticky top-0 z-50 no-print shadow-sm">
            {/* Left: Logo */}
            <div className="flex items-center gap-3">
                <div className="p-1 rounded-lg overflow-hidden w-9 h-9 flex items-center justify-center">
                    <img src="/icon.png" alt="Logo" className="w-full h-full object-contain" />
                </div>
                <h1 className="font-bold text-lg text-gray-900 dark:text-white tracking-tight hidden sm:block">
                    AI-Doc Converter
                </h1>
            </div>

            {/* Center: Pandoc Status */}
            <div className="hidden md:flex items-center gap-3">
                {pandocStatus && (
                    <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold border ${pandocStatus.available
                        ? "bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800"
                        : "bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800"
                        }`}>
                        {pandocStatus.available ? (
                            <>
                                <Zap size={12} />
                                <span>Pandoc {pandocStatus.version?.split(' ')[1] || 'Ready'}</span>
                            </>
                        ) : (
                            <>
                                <AlertCircle size={12} />
                                <span>Pandoc Not Found</span>
                            </>
                        )}
                    </div>
                )}

                <div className="flex items-center gap-2 px-3 py-1 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 rounded-full text-xs font-semibold border border-emerald-200 dark:border-emerald-800">
                    <Check size={12} strokeWidth={3} />
                    READY
                </div>
            </div>

            {/* Right: Actions */}
            <div className="flex items-center gap-2">
                {/* Copy Button */}
                <button
                    onClick={onCopy}
                    className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-all shadow hover:shadow-md active:scale-95"
                >
                    <Copy size={14} />
                    <span>Copy</span>
                </button>

                {/* Export Dropdown */}
                <div className="relative" ref={menuRef}>
                    <button
                        onClick={() => setShowExportMenu(!showExportMenu)}
                        className="flex items-center gap-2 px-3 py-1.5 bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-600 hover:bg-gray-50 dark:hover:bg-slate-700 text-gray-700 dark:text-slate-200 text-sm font-medium rounded-lg transition-all shadow-sm"
                    >
                        <Download size={14} />
                        <span>Export</span>
                        <ChevronDown size={12} className={`transition-transform ${showExportMenu ? 'rotate-180' : ''}`} />
                    </button>

                    {/* Dropdown Menu */}
                    {showExportMenu && (
                        <div className="absolute right-0 top-full mt-2 w-56 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl shadow-xl z-50 p-1.5 animate-in fade-in slide-in-from-top-2 duration-200">
                            <div className="px-3 py-1.5 text-xs font-semibold text-gray-400 dark:text-slate-500 uppercase tracking-wider">
                                Documents
                            </div>

                            <button
                                onClick={() => handleExport(onExportDocx)}
                                className="flex items-center gap-3 w-full text-left px-3 py-2 text-sm text-gray-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                            >
                                <FileType size={16} className="text-blue-600" />
                                <div>
                                    <div className="font-medium">Word Document</div>
                                    <div className="text-xs text-gray-400">.docx - Pandoc</div>
                                </div>
                            </button>



                            <div className="my-1.5 border-t border-gray-200 dark:border-slate-700" />

                            <div className="px-3 py-1.5 text-xs font-semibold text-gray-400 dark:text-slate-500 uppercase tracking-wider">
                                Spreadsheets
                            </div>

                            <button
                                onClick={() => handleExport(onExportExcel)}
                                className="flex items-center gap-3 w-full text-left px-3 py-2 text-sm text-gray-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                            >
                                <FileSpreadsheet size={16} className="text-green-600" />
                                <div>
                                    <div className="font-medium">Excel</div>
                                    <div className="text-xs text-gray-400">.xlsx - Editable cells</div>
                                </div>
                            </button>

                            <div className="my-1.5 border-t border-gray-200 dark:border-slate-700" />

                            <div className="px-3 py-1.5 text-xs font-semibold text-gray-400 dark:text-slate-500 uppercase tracking-wider">
                                Other
                            </div>

                            <button
                                onClick={() => handleExport(onExportHtml)}
                                className="flex items-center gap-3 w-full text-left px-3 py-2 text-sm text-gray-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                            >
                                <FileCode size={16} className="text-orange-500" />
                                <span className="font-medium">HTML</span>
                            </button>

                            <button
                                onClick={() => handleExport(onExportText)}
                                className="flex items-center gap-3 w-full text-left px-3 py-2 text-sm text-gray-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                            >
                                <FileDown size={16} className="text-gray-500" />
                                <span className="font-medium">Plain Text</span>
                            </button>

                            <button
                                onClick={() => handleExport(onExportMarkdown)}
                                className="flex items-center gap-3 w-full text-left px-3 py-2 text-sm text-gray-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                            >
                                <FileText size={16} className="text-purple-500" />
                                <span className="font-medium">Markdown</span>
                            </button>
                        </div>
                    )}
                </div>

                {/* Dark Mode Toggle */}
                {onToggleDarkMode && (
                    <button
                        onClick={onToggleDarkMode}
                        className="p-2 text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                        title={isDarkMode ? 'Light Mode' : 'Dark Mode'}
                    >
                        {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
                    </button>
                )}

                {/* Compatibility Guide */}
                <button
                    onClick={onOpenCompatibility}
                    className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                    title="Format Compatibility Guide"
                >
                    <Info size={18} />
                </button>

                {/* Settings */}
                <button
                    onClick={onOpenSettings}
                    className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                    title="Settings"
                >
                    <Settings size={18} />
                </button>
            </div>
        </nav>
    );
}
