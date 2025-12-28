"use client";
import React, { useState } from 'react';
import { Info, X, Check, AlertTriangle, Ban } from 'lucide-react';
import clsx from 'clsx';

interface CompatibilityGuideProps {
    isOpen: boolean;
    onClose: () => void;
}

// Feature compatibility matrix
const FEATURES = [
    {
        name: 'Bold / Italic / Strikethrough',
        preview: 'full',
        docx: 'full',
        pdf: 'full',
        html: 'full',
        excel: 'none',
        markdown: 'full',
        text: 'none'
    },
    {
        name: 'Headings (H1-H6)',
        preview: 'full',
        docx: 'full',
        pdf: 'full',
        html: 'full',
        excel: 'none',
        markdown: 'full',
        text: 'none'
    },
    {
        name: 'Lists (Bullet / Numbered)',
        preview: 'full',
        docx: 'full',
        pdf: 'full',
        html: 'full',
        excel: 'none',
        markdown: 'full',
        text: 'partial'
    },
    {
        name: 'Tables',
        preview: 'full',
        docx: 'full',
        pdf: 'full',
        html: 'full',
        excel: 'full',
        markdown: 'full',
        text: 'none'
    },
    {
        name: 'Code Blocks',
        preview: 'full',
        docx: 'partial',
        pdf: 'partial',
        html: 'full',
        excel: 'none',
        markdown: 'full',
        text: 'partial'
    },
    {
        name: 'Math (LaTeX)',
        preview: 'full',
        docx: 'full',
        pdf: 'full',
        html: 'full',
        excel: 'none',
        markdown: 'full',
        text: 'none'
    },
    {
        name: 'Images',
        preview: 'full',
        docx: 'full',
        pdf: 'full',
        html: 'full',
        excel: 'none',
        markdown: 'full',
        text: 'none'
    },
    {
        name: 'Links',
        preview: 'full',
        docx: 'full',
        pdf: 'full',
        html: 'full',
        excel: 'none',
        markdown: 'full',
        text: 'none'
    },
    {
        name: 'Blockquotes',
        preview: 'full',
        docx: 'partial',
        pdf: 'partial',
        html: 'full',
        excel: 'none',
        markdown: 'full',
        text: 'none'
    },
    {
        name: 'Text Color (HTML)',
        preview: 'full',
        docx: 'none',
        pdf: 'none',
        html: 'full',
        excel: 'none',
        markdown: 'none',
        text: 'none'
    },
    {
        name: 'Highlight Color (HTML)',
        preview: 'full',
        docx: 'none',
        pdf: 'none',
        html: 'full',
        excel: 'none',
        markdown: 'none',
        text: 'none'
    },
    {
        name: 'Font Family (HTML)',
        preview: 'full',
        docx: 'none',
        pdf: 'none',
        html: 'full',
        excel: 'none',
        markdown: 'none',
        text: 'none'
    },
    {
        name: 'Font Size (HTML)',
        preview: 'full',
        docx: 'none',
        pdf: 'none',
        html: 'full',
        excel: 'none',
        markdown: 'none',
        text: 'none'
    },
];

const StatusIcon = ({ status }: { status: string }) => {
    switch (status) {
        case 'full':
            return <Check className="w-4 h-4 text-green-400" />;
        case 'partial':
            return <AlertTriangle className="w-4 h-4 text-yellow-400" />;
        case 'none':
            return <Ban className="w-4 h-4 text-red-400/50" />;
        default:
            return null;
    }
};

export function CompatibilityGuide({ isOpen, onClose }: CompatibilityGuideProps) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-slate-800 rounded-xl shadow-2xl max-w-4xl w-full max-h-[85vh] overflow-hidden border border-slate-700">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700">
                    <div className="flex items-center gap-2">
                        <Info className="w-5 h-5 text-blue-400" />
                        <h2 className="text-lg font-semibold text-white">Format Compatibility Guide</h2>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 overflow-y-auto max-h-[calc(85vh-80px)]">
                    {/* Legend */}
                    <div className="flex gap-6 mb-6 text-sm">
                        <div className="flex items-center gap-2">
                            <Check className="w-4 h-4 text-green-400" />
                            <span className="text-slate-300">Full Support</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <AlertTriangle className="w-4 h-4 text-yellow-400" />
                            <span className="text-slate-300">Partial Support</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <Ban className="w-4 h-4 text-red-400/50" />
                            <span className="text-slate-300">Not Supported</span>
                        </div>
                    </div>

                    {/* Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-slate-700">
                                    <th className="text-left py-3 px-3 text-slate-300 font-medium">Feature</th>
                                    <th className="text-center py-3 px-2 text-slate-300 font-medium">Preview</th>
                                    <th className="text-center py-3 px-2 text-slate-300 font-medium">DOCX</th>
                                    <th className="text-center py-3 px-2 text-slate-300 font-medium">PDF</th>
                                    <th className="text-center py-3 px-2 text-slate-300 font-medium">HTML</th>
                                    <th className="text-center py-3 px-2 text-slate-300 font-medium">Excel</th>
                                    <th className="text-center py-3 px-2 text-slate-300 font-medium">Markdown</th>
                                    <th className="text-center py-3 px-2 text-slate-300 font-medium">Text</th>
                                </tr>
                            </thead>
                            <tbody>
                                {FEATURES.map((feature, idx) => (
                                    <tr
                                        key={feature.name}
                                        className={clsx(
                                            "border-b border-slate-700/50",
                                            idx % 2 === 0 ? "bg-slate-800" : "bg-slate-800/50"
                                        )}
                                    >
                                        <td className="py-2.5 px-3 text-slate-200">{feature.name}</td>
                                        <td className="py-2.5 px-2 text-center"><StatusIcon status={feature.preview} /></td>
                                        <td className="py-2.5 px-2 text-center"><StatusIcon status={feature.docx} /></td>
                                        <td className="py-2.5 px-2 text-center"><StatusIcon status={feature.pdf} /></td>
                                        <td className="py-2.5 px-2 text-center"><StatusIcon status={feature.html} /></td>
                                        <td className="py-2.5 px-2 text-center"><StatusIcon status={feature.excel} /></td>
                                        <td className="py-2.5 px-2 text-center"><StatusIcon status={feature.markdown} /></td>
                                        <td className="py-2.5 px-2 text-center"><StatusIcon status={feature.text} /></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Notes */}
                    <div className="mt-6 space-y-3">
                        <h3 className="text-sm font-semibold text-white">Important Notes:</h3>
                        <div className="space-y-2 text-sm text-slate-400">
                            <p className="flex items-start gap-2">
                                <span className="text-yellow-400">⚠️</span>
                                <span><strong className="text-slate-200">HTML Styles (Colors, Fonts):</strong> These features use HTML tags. They render in the browser preview and HTML export only. Pandoc strips HTML when converting to DOCX/PDF.</span>
                            </p>
                            <p className="flex items-start gap-2">
                                <span className="text-blue-400">💡</span>
                                <span><strong className="text-slate-200">Best for Word/PDF:</strong> Use standard Markdown formatting (bold, italic, headings, lists, tables, code, math, images, links).</span>
                            </p>
                            <p className="flex items-start gap-2">
                                <span className="text-green-400">✅</span>
                                <span><strong className="text-slate-200">Best for HTML:</strong> All features work including custom colors, fonts, and highlights.</span>
                            </p>
                            <p className="flex items-start gap-2">
                                <span className="text-purple-400">📊</span>
                                <span><strong className="text-slate-200">Excel Export:</strong> Only extracts tabular data from your document. Best for data tables.</span>
                            </p>
                            <p className="flex items-start gap-2">
                                <span className="text-red-400">📄</span>
                                <span><strong className="text-slate-200">PDF Export:</strong> Requires Pandoc + LaTeX (MiKTeX or TeX Live). Falls back to browser Print dialog if not available.</span>
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
