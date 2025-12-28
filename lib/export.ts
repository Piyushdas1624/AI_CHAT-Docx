import {
    Document,
    Packer,
    Paragraph,
    TextRun,
    HeadingLevel,
    AlignmentType,
    Math as DocxMath,
    MathRun,
    MathFraction,
    MathSuperScript,
    MathSubScript,
    ExternalHyperlink,
    ImageRun,
    CheckBox,
    TableCell,
    TableRow,
    Table,
    WidthType,
    BorderStyle
} from "docx";
import { saveAs } from "file-saver";
import { preprocessContent } from "./utils";
import temml from "temml";

// ============================================================================
// CONFIGURATION
// ============================================================================

const STYLES = {
    title: {
        heading: HeadingLevel.TITLE,
        alignment: AlignmentType.CENTER,
        spacing: { after: 400 }
    },
    h1: {
        heading: HeadingLevel.HEADING_1,
        spacing: { before: 400, after: 200 }
    },
    h2: {
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 300, after: 150 }
    },
    h3: {
        heading: HeadingLevel.HEADING_3,
        spacing: { before: 200, after: 100 }
    },
    paragraph: {
        spacing: { after: 120 }
    }
};

// ============================================================================
// LATEX TO WORD MATH CONVERSION
// ============================================================================

/**
 * Convert LaTeX to docx Math objects using proper Word math components
 */
const latexToWordMath = (latex: string): DocxMath | TextRun => {
    try {
        // Generate MathML using Temml
        const mathml = temml.renderToString(latex, {
            throwOnError: false,
            displayMode: false
        });

        // Parse the MathML and convert to docx Math
        return parseMathMLToDocx(mathml, latex);
    } catch (error) {
        console.error('LaTeX conversion error:', error);
        // Fallback to cleaned text
        return new TextRun({ text: cleanLatexFallback(latex), italics: true });
    }
};

/**
 * Parse Temml's MathML output and convert to docx Math components
 */
const parseMathMLToDocx = (mathml: string, originalLatex: string): DocxMath => {
    // For now, we'll build the Math structure from the original LaTeX
    // since direct MathML parsing is complex
    const children = parseLatexToMathComponents(originalLatex);

    return new DocxMath({
        children: children.length > 0 ? children : [new MathRun(originalLatex)]
    });
};

/**
 * Parse LaTeX string into docx Math components
 */
const parseLatexToMathComponents = (latex: string): any[] => {
    const components: any[] = [];
    let i = 0;

    const parseGroup = (): any[] => {
        const group: any[] = [];
        if (latex[i] === '{') {
            i++; // skip {
            while (i < latex.length && latex[i] !== '}') {
                group.push(...parseNext());
            }
            if (i < latex.length) i++; // skip }
        } else {
            group.push(...parseNext());
        }
        return group;
    };

    const parseNext = (): any[] => {
        if (i >= latex.length) return [];

        const char = latex[i];

        // Skip whitespace
        if (/\s/.test(char)) {
            i++;
            return [];
        }

        // Command
        if (char === '\\') {
            i++;
            let cmd = '';
            while (i < latex.length && /[a-zA-Z]/.test(latex[i])) {
                cmd += latex[i];
                i++;
            }

            // Handle commands
            switch (cmd) {
                case 'vec':
                    const vecInner = parseGroup();
                    // Word's vector notation - use combining arrow
                    return [new MathRun(vecInner.map((c: any) => c.text || '').join('') + '⃗')];

                case 'hat':
                    const hatInner = parseGroup();
                    return [new MathRun(hatInner.map((c: any) => c.text || '').join('') + '̂')];

                case 'bar':
                    const barInner = parseGroup();
                    return [new MathRun(barInner.map((c: any) => c.text || '').join('') + '̄')];

                case 'frac':
                    const num = parseGroup();
                    const den = parseGroup();
                    return [new MathFraction({
                        numerator: num.length > 0 ? num : [new MathRun('?')],
                        denominator: den.length > 0 ? den : [new MathRun('?')]
                    })];

                case 'sqrt':
                    const sqrtInner = parseGroup();
                    return [new MathRun('√'), ...sqrtInner];

                case 'times': return [new MathRun('×')];
                case 'cdot': return [new MathRun('·')];
                case 'circ': return [new MathRun('°')];
                case 'pm': return [new MathRun('±')];
                case 'mp': return [new MathRun('∓')];
                case 'leq': return [new MathRun('≤')];
                case 'geq': return [new MathRun('≥')];
                case 'neq': return [new MathRun('≠')];
                case 'approx': return [new MathRun('≈')];
                case 'equiv': return [new MathRun('≡')];
                case 'infty': return [new MathRun('∞')];
                case 'pi': return [new MathRun('π')];
                case 'alpha': return [new MathRun('α')];
                case 'beta': return [new MathRun('β')];
                case 'gamma': return [new MathRun('γ')];
                case 'delta': return [new MathRun('δ')];
                case 'theta': return [new MathRun('θ')];
                case 'lambda': return [new MathRun('λ')];
                case 'mu': return [new MathRun('μ')];
                case 'sigma': return [new MathRun('σ')];
                case 'omega': return [new MathRun('ω')];
                case 'Delta': return [new MathRun('Δ')];
                case 'Sigma': return [new MathRun('Σ')];
                case 'Omega': return [new MathRun('Ω')];
                case 'sum': return [new MathRun('∑')];
                case 'int': return [new MathRun('∫')];
                case 'partial': return [new MathRun('∂')];
                case 'nabla': return [new MathRun('∇')];
                case 'rightarrow': return [new MathRun('→')];
                case 'leftarrow': return [new MathRun('←')];
                case 'Rightarrow': return [new MathRun('⇒')];
                case 'Leftarrow': return [new MathRun('⇐')];
                case 'sin': return [new MathRun('sin')];
                case 'cos': return [new MathRun('cos')];
                case 'tan': return [new MathRun('tan')];
                case 'log': return [new MathRun('log')];
                case 'ln': return [new MathRun('ln')];
                case 'lim': return [new MathRun('lim')];

                default:
                    // Unknown command - output as text
                    return [new MathRun(cmd)];
            }
        }

        // Superscript
        if (char === '^') {
            i++;
            const script = parseGroup();
            const prev = components.pop();
            if (prev) {
                return [new MathSuperScript({
                    children: [prev],
                    superScript: script.length > 0 ? script : [new MathRun('?')]
                })];
            }
            return script;
        }

        // Subscript
        if (char === '_') {
            i++;
            const script = parseGroup();
            const prev = components.pop();
            if (prev) {
                return [new MathSubScript({
                    children: [prev],
                    subScript: script.length > 0 ? script : [new MathRun('?')]
                })];
            }
            return script;
        }

        // Grouping
        if (char === '{') {
            return parseGroup();
        }

        // Regular character
        i++;
        return [new MathRun(char)];
    };

    while (i < latex.length) {
        const result = parseNext();
        components.push(...result);
    }

    return components;
};

/**
 * Clean LaTeX for fallback text display
 */
const cleanLatexFallback = (latex: string): string => {
    let text = latex;

    // Common replacements
    const replacements: [RegExp, string][] = [
        [/\\vec\s*\{?(\w)\}?/g, '$1⃗'],
        [/\\hat\s*\{?(\w)\}?/g, '$1̂'],
        [/\\bar\s*\{?(\w)\}?/g, '$1̄'],
        [/\\frac\s*\{([^}]*)\}\s*\{([^}]*)\}/g, '($1/$2)'],
        [/\\sqrt\s*\{([^}]*)\}/g, '√($1)'],
        [/\\times/g, '×'],
        [/\\cdot/g, '·'],
        [/\\circ/g, '°'],
        [/\\pm/g, '±'],
        [/\\leq/g, '≤'],
        [/\\geq/g, '≥'],
        [/\\neq/g, '≠'],
        [/\\approx/g, '≈'],
        [/\\infty/g, '∞'],
        [/\\pi/g, 'π'],
        [/\\alpha/g, 'α'],
        [/\\beta/g, 'β'],
        [/\\theta/g, 'θ'],
        [/\\Delta/g, 'Δ'],
        [/\\Sigma/g, 'Σ'],
        [/\\sum/g, '∑'],
        [/\\int/g, '∫'],
        [/\\rightarrow/g, '→'],
        [/\\Rightarrow/g, '⇒'],
        [/\{|\}/g, ''],
        [/\\/g, '']
    ];

    for (const [pattern, replacement] of replacements) {
        text = text.replace(pattern, replacement);
    }

    return text;
};

// ============================================================================
// MARKDOWN PARSING
// ============================================================================

interface ParsedBlock {
    type: 'heading' | 'paragraph' | 'list' | 'code' | 'blockquote' | 'hr' | 'checkbox';
    level?: number;
    content: string;
    items?: string[];
    checked?: boolean;
}

/**
 * Parse markdown into structured blocks
 */
const parseMarkdown = (markdown: string): ParsedBlock[] => {
    const blocks: ParsedBlock[] = [];
    const lines = markdown.split('\n');
    let i = 0;

    while (i < lines.length) {
        const line = lines[i];
        const trimmed = line.trim();

        // Empty line
        if (!trimmed) {
            i++;
            continue;
        }

        // Horizontal rule
        if (/^[-*_]{3,}$/.test(trimmed)) {
            blocks.push({ type: 'hr', content: '' });
            i++;
            continue;
        }

        // Heading
        const headingMatch = trimmed.match(/^(#{1,6})\s+(.*)$/);
        if (headingMatch) {
            blocks.push({
                type: 'heading',
                level: headingMatch[1].length,
                content: headingMatch[2]
            });
            i++;
            continue;
        }

        // Checkbox list item
        const checkboxMatch = trimmed.match(/^[-*]\s*\[([ xX])\]\s*(.*)$/);
        if (checkboxMatch) {
            blocks.push({
                type: 'checkbox',
                checked: checkboxMatch[1].toLowerCase() === 'x',
                content: checkboxMatch[2]
            });
            i++;
            continue;
        }

        // List item
        const listMatch = trimmed.match(/^[-*+]\s+(.*)$/) || trimmed.match(/^\d+\.\s+(.*)$/);
        if (listMatch) {
            const items: string[] = [listMatch[1]];
            i++;
            // Collect consecutive list items
            while (i < lines.length) {
                const nextLine = lines[i].trim();
                const nextMatch = nextLine.match(/^[-*+]\s+(.*)$/) || nextLine.match(/^\d+\.\s+(.*)$/);
                if (nextMatch) {
                    items.push(nextMatch[1]);
                    i++;
                } else {
                    break;
                }
            }
            blocks.push({ type: 'list', content: '', items });
            continue;
        }

        // Code block
        if (trimmed.startsWith('```')) {
            const codeLines: string[] = [];
            i++;
            while (i < lines.length && !lines[i].trim().startsWith('```')) {
                codeLines.push(lines[i]);
                i++;
            }
            i++; // skip closing ```
            blocks.push({ type: 'code', content: codeLines.join('\n') });
            continue;
        }

        // Blockquote
        if (trimmed.startsWith('>')) {
            const quoteLines: string[] = [trimmed.replace(/^>\s*/, '')];
            i++;
            while (i < lines.length && lines[i].trim().startsWith('>')) {
                quoteLines.push(lines[i].trim().replace(/^>\s*/, ''));
                i++;
            }
            blocks.push({ type: 'blockquote', content: quoteLines.join('\n') });
            continue;
        }

        // Regular paragraph
        blocks.push({ type: 'paragraph', content: trimmed });
        i++;
    }

    return blocks;
};

// ============================================================================
// INLINE CONTENT PROCESSING
// ============================================================================

/**
 * Process inline content (bold, italic, math, links, etc.)
 */
const processInlineContent = (text: string): (TextRun | DocxMath)[] => {
    const runs: (TextRun | DocxMath)[] = [];

    // First, handle math blocks
    // Split by $$ (block) and $ (inline)
    const parts = text.split(/(\$\$[\s\S]*?\$\$|\$[^\$\n]+\$)/g);

    for (const part of parts) {
        if (!part) continue;

        if (part.startsWith('$$') && part.endsWith('$$')) {
            // Block math
            const latex = part.slice(2, -2).trim();
            const mathObj = latexToWordMath(latex);
            runs.push(mathObj);
        } else if (part.startsWith('$') && part.endsWith('$')) {
            // Inline math
            const latex = part.slice(1, -1).trim();
            const mathObj = latexToWordMath(latex);
            runs.push(mathObj);
        } else {
            // Regular text - process formatting
            runs.push(...processFormattedText(part));
        }
    }

    return runs;
};

/**
 * Process text formatting (bold, italic, strikethrough)
 */
const processFormattedText = (text: string): TextRun[] => {
    const runs: TextRun[] = [];

    // Process bold, italic, strikethrough
    // For simplicity, we'll do a basic regex approach
    let remaining = text;

    // Bold + Italic (***text***)
    remaining = remaining.replace(/\*\*\*([^*]+)\*\*\*/g, (_, content) => {
        runs.push(new TextRun({ text: content, bold: true, italics: true }));
        return '';
    });

    // Bold (**text**)
    const boldPattern = /\*\*([^*]+)\*\*/g;
    let lastIndex = 0;
    let match;
    const processedParts: { text: string; bold?: boolean; italic?: boolean }[] = [];

    // Simple approach: split and process
    const segments = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|~~[^~]+~~)/g);

    for (const segment of segments) {
        if (!segment) continue;

        if (segment.startsWith('**') && segment.endsWith('**')) {
            runs.push(new TextRun({ text: segment.slice(2, -2), bold: true }));
        } else if (segment.startsWith('*') && segment.endsWith('*')) {
            runs.push(new TextRun({ text: segment.slice(1, -1), italics: true }));
        } else if (segment.startsWith('~~') && segment.endsWith('~~')) {
            runs.push(new TextRun({ text: segment.slice(2, -2), strike: true }));
        } else {
            runs.push(new TextRun({ text: segment }));
        }
    }

    return runs;
};

// ============================================================================
// DOCUMENT GENERATION
// ============================================================================

/**
 * Convert a parsed block to docx Paragraph(s)
 */
const blockToParagraphs = (block: ParsedBlock): Paragraph[] => {
    switch (block.type) {
        case 'heading':
            const headingLevel = block.level === 1 ? HeadingLevel.HEADING_1 :
                block.level === 2 ? HeadingLevel.HEADING_2 :
                    block.level === 3 ? HeadingLevel.HEADING_3 :
                        block.level === 4 ? HeadingLevel.HEADING_4 :
                            block.level === 5 ? HeadingLevel.HEADING_5 :
                                HeadingLevel.HEADING_6;
            return [new Paragraph({
                children: processInlineContent(block.content),
                heading: headingLevel,
                spacing: { before: 240, after: 120 }
            })];

        case 'paragraph':
            return [new Paragraph({
                children: processInlineContent(block.content),
                spacing: { after: 120 }
            })];

        case 'list':
            return (block.items || []).map((item, index) => new Paragraph({
                children: [
                    new TextRun({ text: `${index + 1}. ` }),
                    ...processInlineContent(item)
                ],
                indent: { left: 720 },
                spacing: { after: 60 }
            }));

        case 'checkbox':
            return [new Paragraph({
                children: [
                    new TextRun({ text: block.checked ? '☑ ' : '☐ ' }),
                    ...processInlineContent(block.content)
                ],
                spacing: { after: 60 }
            })];

        case 'code':
            return [new Paragraph({
                children: [new TextRun({
                    text: block.content,
                    font: { name: 'Consolas' },
                    size: 20 // 10pt
                })],
                shading: { fill: 'EEEEEE' },
                spacing: { before: 120, after: 120 }
            })];

        case 'blockquote':
            return [new Paragraph({
                children: processInlineContent(block.content),
                indent: { left: 720 },
                border: {
                    left: { style: BorderStyle.SINGLE, size: 12, color: '999999' }
                },
                spacing: { before: 120, after: 120 }
            })];

        case 'hr':
            return [new Paragraph({
                border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: 'CCCCCC' } },
                spacing: { before: 240, after: 240 }
            })];

        default:
            return [new Paragraph({ text: block.content })];
    }
};

// ============================================================================
// MAIN EXPORT FUNCTION
// ============================================================================

export const exportToDocx = async (markdown: string, filename: string = "document.docx") => {
    try {
        // Preprocess to normalize math delimiters
        const processed = preprocessContent(markdown);

        // Parse markdown into blocks
        const blocks = parseMarkdown(processed);

        // Convert blocks to paragraphs
        const paragraphs: Paragraph[] = [];

        for (const block of blocks) {
            paragraphs.push(...blockToParagraphs(block));
        }

        // Create document
        const doc = new Document({
            sections: [{
                properties: {
                    page: {
                        margin: {
                            top: 1440,    // 1 inch
                            right: 1440,
                            bottom: 1440,
                            left: 1440
                        }
                    }
                },
                children: paragraphs
            }]
        });

        // Generate and save
        const blob = await Packer.toBlob(doc);
        saveAs(blob, filename);

        console.log('Document exported successfully');
    } catch (error) {
        console.error('Export error:', error);
        throw error;
    }
};
