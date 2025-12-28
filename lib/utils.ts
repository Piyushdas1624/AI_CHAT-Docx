import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

// Helper to normalize AI-style math delimiters to standard format
export const preprocessContent = (text: string) => {
    let processed = text;

    // 1. Standard LaTeX delimiters: \[ ... \] -> $$ ... $$
    processed = processed.replace(/\\\[([\s\S]*?)\\\]/g, (_, equation) => `$$${equation}$$`);

    // 2. Standard LaTeX delimiters: \( ... \) -> $ ... $
    processed = processed.replace(/\\\(([\s\S]*?)\\\)/g, (_, equation) => `$${equation}$`);

    // 3. Heuristic: ChatGPT/AI often outputs math in (...) or [...] WITHOUT backslashes on the brackets,
    //    but DOES include backslashes for the commands inside (e.g. (\vec{a}) or [\sum]).
    processed = processed.replace(/\(([^)\n]*?\\[^)\n]*?)\)/g, (match, inner) => {
        return `$${inner}$`;
    });

    processed = processed.replace(/\[([^\]\n]*?\\[^\]\n]*?)\]/g, (match, inner) => {
        return `$$${inner}$$`;
    });

    return processed;
};

// Basic cleaner to make LaTeX readable in plain text (DOCX fallback)
export const cleanLatexForText = (text: string) => {
    let cleaned = preprocessContent(text);

    // Remove delimiters
    cleaned = cleaned.replace(/\$\$/g, '');
    cleaned = cleaned.replace(/\$/g, '');

    // Common Symbols Replacement
    cleaned = cleaned.replace(/\\vec ?(\w)/g, '$1→'); // \vec a -> a→
    cleaned = cleaned.replace(/\\times/g, '×');
    cleaned = cleaned.replace(/\\cdot/g, '·');
    cleaned = cleaned.replace(/\\hat ?(\w)/g, '$1^'); // \hat i -> i^
    cleaned = cleaned.replace(/\\circ/g, '°');
    cleaned = cleaned.replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, '($1/$2)'); // \frac{a}{b} -> (a/b)
    cleaned = cleaned.replace(/\\pm/g, '±');
    cleaned = cleaned.replace(/\\approx/g, '≈');
    cleaned = cleaned.replace(/\\neq/g, '≠');
    cleaned = cleaned.replace(/\\leq/g, '≤');
    cleaned = cleaned.replace(/\\geq/g, '≥');
    cleaned = cleaned.replace(/\\alpha/g, 'α');
    cleaned = cleaned.replace(/\\beta/g, 'β');
    cleaned = cleaned.replace(/\\theta/g, 'θ');
    cleaned = cleaned.replace(/\\pi/g, 'π');
    cleaned = cleaned.replace(/\\infty/g, '∞');

    // Cleanup remaining backslashes for commands we missed
    cleaned = cleaned.replace(/\\[a-zA-Z]+/g, '');
    cleaned = cleaned.replace(/\{|\}/g, ''); // Remove curly braces

    return cleaned;
};
