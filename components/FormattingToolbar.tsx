"use client";
import React, { useState, useRef, useEffect } from 'react';
import {
    Bold,
    Italic,
    Strikethrough,
    List,
    ListOrdered,
    Quote,
    Code,
    Link as LinkIcon,
    Image as ImageIcon,
    Table,
    Heading1,
    Heading2,
    Heading3,
    Trash2,
    Clipboard,
    Type,
    Palette,
    Highlighter,
    ChevronDown,
    PaintBucket
} from 'lucide-react';
import clsx from 'clsx';

interface FormattingToolbarProps {
    onFormat: (type: 'wrap' | 'prefix' | 'insert', data: { before?: string; after?: string; prefix?: string; text?: string }) => void;
    onClear: () => void;
    onPaste: () => void;
}

interface ToolButtonProps {
    icon: React.ReactNode;
    label: string;
    onClick: () => void;
    active?: boolean;
    disabled?: boolean;
}

const ToolButton: React.FC<ToolButtonProps> = ({ icon, label, onClick, active, disabled }) => (
    <button
        onClick={onClick}
        title={label}
        disabled={disabled}
        className={clsx(
            "p-1.5 rounded transition-colors",
            disabled && "opacity-40 cursor-not-allowed",
            active
                ? "bg-blue-500/20 text-blue-400"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-700"
        )}
    >
        {icon}
    </button>
);

const Divider = () => (
    <div className="w-px h-6 bg-slate-600 mx-1" />
);

// Color options for text and highlight
const TEXT_COLORS = [
    { name: 'Default', color: '', class: 'bg-slate-600' },
    { name: 'Red', color: 'red', class: 'bg-red-500' },
    { name: 'Orange', color: 'orange', class: 'bg-orange-500' },
    { name: 'Yellow', color: 'yellow', class: 'bg-yellow-500' },
    { name: 'Green', color: 'green', class: 'bg-green-500' },
    { name: 'Blue', color: 'blue', class: 'bg-blue-500' },
    { name: 'Purple', color: 'purple', class: 'bg-purple-500' },
    { name: 'Pink', color: 'pink', class: 'bg-pink-500' },
];

const HIGHLIGHT_COLORS = [
    { name: 'None', color: '', class: 'bg-transparent border border-slate-500' },
    { name: 'Yellow', color: 'yellow', class: 'bg-yellow-300' },
    { name: 'Green', color: 'lime', class: 'bg-lime-300' },
    { name: 'Cyan', color: 'cyan', class: 'bg-cyan-300' },
    { name: 'Pink', color: 'pink', class: 'bg-pink-300' },
    { name: 'Orange', color: 'orange', class: 'bg-orange-300' },
];

// Font families
const FONT_FAMILIES = [
    { name: 'Default', value: '' },
    { name: 'Sans-serif', value: 'Arial, sans-serif' },
    { name: 'Serif', value: 'Georgia, serif' },
    { name: 'Monospace', value: 'Consolas, monospace' },
    { name: 'Cursive', value: 'Comic Sans MS, cursive' },
];

// Font sizes
const FONT_SIZES = ['12', '14', '16', '18', '20', '24', '28', '32', '48'];

export function FormattingToolbar({ onFormat, onClear, onPaste }: FormattingToolbarProps) {
    const [showTextColor, setShowTextColor] = useState(false);
    const [showHighlight, setShowHighlight] = useState(false);
    const [showFontFamily, setShowFontFamily] = useState(false);
    const [showFontSize, setShowFontSize] = useState(false);

    const textColorRef = useRef<HTMLDivElement>(null);
    const highlightRef = useRef<HTMLDivElement>(null);
    const fontFamilyRef = useRef<HTMLDivElement>(null);
    const fontSizeRef = useRef<HTMLDivElement>(null);

    // Close dropdowns when clicking outside
    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (textColorRef.current && !textColorRef.current.contains(e.target as Node)) setShowTextColor(false);
            if (highlightRef.current && !highlightRef.current.contains(e.target as Node)) setShowHighlight(false);
            if (fontFamilyRef.current && !fontFamilyRef.current.contains(e.target as Node)) setShowFontFamily(false);
            if (fontSizeRef.current && !fontSizeRef.current.contains(e.target as Node)) setShowFontSize(false);
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const applyTextColor = (color: string) => {
        if (color) {
            onFormat('wrap', { before: `<span style="color:${color}">`, after: '</span>' });
        }
        setShowTextColor(false);
    };

    const applyHighlight = (color: string) => {
        if (color) {
            onFormat('wrap', { before: `<mark style="background-color:${color}">`, after: '</mark>' });
        }
        setShowHighlight(false);
    };

    const applyFontFamily = (font: string) => {
        if (font) {
            onFormat('wrap', { before: `<span style="font-family:${font}">`, after: '</span>' });
        }
        setShowFontFamily(false);
    };

    const applyFontSize = (size: string) => {
        if (size) {
            onFormat('wrap', { before: `<span style="font-size:${size}px">`, after: '</span>' });
        }
        setShowFontSize(false);
    };

    return (
        <div className="flex items-center gap-0.5 px-3 py-2 bg-slate-800 border-b border-slate-700 flex-wrap">
            {/* File Actions */}
            <ToolButton
                icon={<Clipboard size={16} />}
                label="Paste (Ctrl+V)"
                onClick={onPaste}
            />
            <ToolButton
                icon={<Trash2 size={16} />}
                label="Clear All"
                onClick={onClear}
            />

            <Divider />

            {/* Font Family Dropdown */}
            <div className="relative" ref={fontFamilyRef}>
                <button
                    onClick={() => setShowFontFamily(!showFontFamily)}
                    className="flex items-center gap-1 px-2 py-1 text-xs text-slate-400 hover:text-slate-200 hover:bg-slate-700 rounded transition-colors"
                    title="Font Family"
                >
                    <Type size={14} />
                    <span className="hidden sm:inline">Font</span>
                    <ChevronDown size={10} />
                </button>
                {showFontFamily && (
                    <div className="absolute top-full left-0 mt-1 bg-slate-700 border border-slate-600 rounded-lg shadow-xl z-50 p-1 min-w-[140px]">
                        {FONT_FAMILIES.map(f => (
                            <button
                                key={f.name}
                                onClick={() => applyFontFamily(f.value)}
                                className="block w-full text-left px-3 py-1.5 text-sm text-slate-200 hover:bg-slate-600 rounded"
                                style={{ fontFamily: f.value || 'inherit' }}
                            >
                                {f.name}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {/* Font Size Dropdown */}
            <div className="relative" ref={fontSizeRef}>
                <button
                    onClick={() => setShowFontSize(!showFontSize)}
                    className="flex items-center gap-1 px-2 py-1 text-xs text-slate-400 hover:text-slate-200 hover:bg-slate-700 rounded transition-colors"
                    title="Font Size"
                >
                    <span className="font-mono">A</span>
                    <ChevronDown size={10} />
                </button>
                {showFontSize && (
                    <div className="absolute top-full left-0 mt-1 bg-slate-700 border border-slate-600 rounded-lg shadow-xl z-50 p-1 min-w-[80px] max-h-[200px] overflow-y-auto">
                        {FONT_SIZES.map(size => (
                            <button
                                key={size}
                                onClick={() => applyFontSize(size)}
                                className="block w-full text-left px-3 py-1 text-sm text-slate-200 hover:bg-slate-600 rounded"
                            >
                                {size}px
                            </button>
                        ))}
                    </div>
                )}
            </div>

            <Divider />

            {/* Text Formatting */}
            <ToolButton
                icon={<Bold size={16} />}
                label="Bold (Ctrl+B)"
                onClick={() => onFormat('wrap', { before: '**', after: '**' })}
            />
            <ToolButton
                icon={<Italic size={16} />}
                label="Italic (Ctrl+I)"
                onClick={() => onFormat('wrap', { before: '*', after: '*' })}
            />
            <ToolButton
                icon={<Strikethrough size={16} />}
                label="Strikethrough"
                onClick={() => onFormat('wrap', { before: '~~', after: '~~' })}
            />

            {/* Text Color Dropdown */}
            <div className="relative" ref={textColorRef}>
                <button
                    onClick={() => setShowTextColor(!showTextColor)}
                    className="flex items-center gap-1 p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-700 rounded transition-colors"
                    title="Text Color"
                >
                    <Palette size={16} />
                </button>
                {showTextColor && (
                    <div className="absolute top-full left-0 mt-1 bg-slate-700 border border-slate-600 rounded-lg shadow-xl z-50 p-2">
                        <div className="text-xs text-slate-400 mb-2">Text Color</div>
                        <div className="flex gap-1">
                            {TEXT_COLORS.map(c => (
                                <button
                                    key={c.name}
                                    onClick={() => applyTextColor(c.color)}
                                    className={clsx("w-6 h-6 rounded-full", c.class, "hover:ring-2 ring-white/50")}
                                    title={c.name}
                                />
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Highlight Color Dropdown */}
            <div className="relative" ref={highlightRef}>
                <button
                    onClick={() => setShowHighlight(!showHighlight)}
                    className="flex items-center gap-1 p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-700 rounded transition-colors"
                    title="Highlight Color"
                >
                    <Highlighter size={16} />
                </button>
                {showHighlight && (
                    <div className="absolute top-full left-0 mt-1 bg-slate-700 border border-slate-600 rounded-lg shadow-xl z-50 p-2">
                        <div className="text-xs text-slate-400 mb-2">Highlight</div>
                        <div className="flex gap-1">
                            {HIGHLIGHT_COLORS.map(c => (
                                <button
                                    key={c.name}
                                    onClick={() => applyHighlight(c.color)}
                                    className={clsx("w-6 h-6 rounded", c.class, "hover:ring-2 ring-white/50")}
                                    title={c.name}
                                />
                            ))}
                        </div>
                    </div>
                )}
            </div>

            <Divider />

            {/* Headings */}
            <ToolButton
                icon={<Heading1 size={16} />}
                label="Heading 1"
                onClick={() => onFormat('prefix', { prefix: '# ' })}
            />
            <ToolButton
                icon={<Heading2 size={16} />}
                label="Heading 2"
                onClick={() => onFormat('prefix', { prefix: '## ' })}
            />
            <ToolButton
                icon={<Heading3 size={16} />}
                label="Heading 3"
                onClick={() => onFormat('prefix', { prefix: '### ' })}
            />

            <Divider />

            {/* Lists */}
            <ToolButton
                icon={<List size={16} />}
                label="Bullet List"
                onClick={() => onFormat('prefix', { prefix: '- ' })}
            />
            <ToolButton
                icon={<ListOrdered size={16} />}
                label="Numbered List"
                onClick={() => onFormat('prefix', { prefix: '1. ' })}
            />

            <Divider />

            {/* Blocks */}
            <ToolButton
                icon={<Quote size={16} />}
                label="Blockquote"
                onClick={() => onFormat('prefix', { prefix: '> ' })}
            />
            <ToolButton
                icon={<Code size={16} />}
                label="Code Block"
                onClick={() => onFormat('wrap', { before: '```\n', after: '\n```' })}
            />

            <Divider />

            {/* Insert */}
            <ToolButton
                icon={<LinkIcon size={16} />}
                label="Insert Link"
                onClick={() => onFormat('insert', { text: '[Link Text](https://example.com)' })}
            />
            <ToolButton
                icon={<ImageIcon size={16} />}
                label="Insert Image"
                onClick={() => onFormat('insert', { text: '![Alt Text](image-url.png)' })}
            />
            <ToolButton
                icon={<Table size={16} />}
                label="Insert Table"
                onClick={() => onFormat('insert', { text: '\n| Header 1 | Header 2 | Header 3 |\n|----------|----------|----------|\n| Cell 1   | Cell 2   | Cell 3   |\n' })}
            />

            <Divider />

            {/* Math */}
            <button
                onClick={() => onFormat('insert', { text: '$E = mc^2$' })}
                title="Inline Math"
                className="px-2 py-1 text-xs font-mono text-slate-400 hover:text-slate-200 hover:bg-slate-700 rounded transition-colors"
            >
                $x$
            </button>
            <button
                onClick={() => onFormat('insert', { text: '\n$$\n\\frac{a}{b}\n$$\n' })}
                title="Block Math"
                className="px-2 py-1 text-xs font-mono text-slate-400 hover:text-slate-200 hover:bg-slate-700 rounded transition-colors"
            >
                $$
            </button>

            {/* Note about limitations */}
            <div className="ml-auto text-xs text-slate-500 hidden xl:block">
                ⚠️ Colors/fonts use HTML (render in HTML export only)
            </div>
        </div>
    );
}
