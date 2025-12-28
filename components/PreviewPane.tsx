"use client";
import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { preprocessContent } from '@/lib/utils';
import clsx from 'clsx';

interface PreviewPaneProps {
    content: string;
}

export function PreviewPane({ content }: PreviewPaneProps) {
    const processedContent = preprocessContent(content);

    return (
        <div className="h-full w-full bg-gray-100 dark:bg-slate-800 overflow-y-auto overflow-x-hidden flex justify-center pb-20" id="preview-container">
            <div
                id="preview-content"
                className={clsx(
                    "bg-white dark:bg-slate-900 shadow-xl my-8 min-h-[29.7cm] w-[21cm] p-[2.5cm] text-black dark:text-gray-100 prose prose-slate dark:prose-invert max-w-none transition-all h-fit",
                    "print:shadow-none print:w-full print:h-auto print:p-0 print:m-0 print:my-0 print:bg-white print:text-black"
                )}>
                <ReactMarkdown
                    remarkPlugins={[remarkGfm, remarkMath]}
                    rehypePlugins={[rehypeKatex]}
                    components={{
                        // @ts-ignore
                        code({ node, inline, className, children, ...props }: any) {
                            const match = /language-(\w+)/.exec(className || '');
                            return !inline && match ? (
                                <SyntaxHighlighter
                                    // @ts-ignore
                                    style={oneDark}
                                    language={match[1]}
                                    PreTag="div"
                                    {...props}
                                >
                                    {String(children).replace(/\n$/, '')}
                                </SyntaxHighlighter>
                            ) : (
                                <code className={`${className} bg-gray-100 text-red-500 rounded px-1 py-0.5`} {...props}>
                                    {children}
                                </code>
                            );
                        },
                        table: ({ node, ...props }) => (
                            <div className="overflow-x-auto my-6 border border-gray-300 rounded-lg">
                                <table className="min-w-full divide-y divide-gray-300" {...props} />
                            </div>
                        ),
                        th: ({ node, ...props }) => (
                            <th className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-gray-100 bg-gray-50 dark:bg-slate-700" {...props} />
                        ),
                        td: ({ node, ...props }) => (
                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500 dark:text-gray-300" {...props} />
                        ),
                        blockquote: ({ node, ...props }) => (
                            <blockquote className="border-l-4 border-blue-500 pl-4 py-1 my-4 bg-blue-50 dark:bg-blue-900/30 italic rounded-r text-gray-700 dark:text-gray-200" {...props} />
                        ),
                        img: ({ node, ...props }) => (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img className="rounded-lg shadow-md mx-auto my-4 max-h-[500px]" {...props} alt={props.alt || ''} />
                        )
                    }}
                >
                    {processedContent}
                </ReactMarkdown>
            </div>
        </div>
    );
}
