"use client";
import React, { useRef, forwardRef, useImperativeHandle } from 'react';

interface EditorPaneProps {
    value: string;
    onChange: (val: string) => void;
    onPaste?: (text: string) => void;
}

export const EditorPane = forwardRef<HTMLTextAreaElement, EditorPaneProps>(
    function EditorPane({ value, onChange, onPaste }, ref) {
        const lineNumbersRef = useRef<HTMLDivElement>(null);
        const textareaRef = useRef<HTMLTextAreaElement>(null);

        // Expose textarea ref to parent
        useImperativeHandle(ref, () => textareaRef.current!, []);

        const handleScroll = () => {
            if (lineNumbersRef.current && textareaRef.current) {
                lineNumbersRef.current.scrollTop = textareaRef.current.scrollTop;
            }
        };

        const handlePaste = (e: React.ClipboardEvent) => {
            const text = e.clipboardData.getData('text');
            if (onPaste) {
                onPaste(text);
            }
        };

        const lines = value.split('\n');

        return (
            <div className="flex h-full w-full bg-[#1e1e1e] text-[#d4d4d4] font-mono text-sm relative overflow-hidden">
                {/* Line Numbers */}
                <div
                    ref={lineNumbersRef}
                    className="flex flex-col items-end pt-4 pb-4 pr-4 pl-2 text-[#6e7681] bg-[#1e1e1e] select-none border-r border-[#333] min-w-[3.5rem] text-right overflow-hidden h-full"
                    aria-hidden="true"
                >
                    {lines.map((_, i) => (
                        <div key={i} className="leading-[1.5rem] h-[1.5rem]">{i + 1}</div>
                    ))}
                    <div className="h-full"></div>
                </div>

                {/* Editor */}
                <textarea
                    ref={textareaRef}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    onScroll={handleScroll}
                    onPaste={handlePaste}
                    className="flex-1 bg-transparent border-0 outline-none p-4 resize-none leading-[1.5rem] w-full h-full text-[#d4d4d4] whitespace-pre focus:ring-0 font-mono"
                    spellCheck={false}
                    placeholder="Paste your AI chat export here..."
                />
            </div>
        );
    });
