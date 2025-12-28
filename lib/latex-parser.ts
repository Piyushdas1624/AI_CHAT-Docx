import { Math, TextRun, MathFraction, MathSuperScript, MathSubScript, XmlComponent } from "docx";

// Custom MathAccent component since it's missing from exports
// Structure: <m:acc> <m:accPr> <m:chr m:val="..."/> </m:accPr> <m:e> ... </m:e> </m:acc>

class GenericXmlComponent extends XmlComponent {
    constructor(tag: string) {
        super(tag);
    }
}

class MathAccent extends XmlComponent {
    constructor(options: { children: any[], accent: string }) {
        super("m:acc");
        this.root.push(
            new GenericXmlComponent("m:accPr").addChildElement(
                (new GenericXmlComponent("m:chr") as any).addAttribute("m:val", options.accent)
            )
        );
        const element = new GenericXmlComponent("m:e");
        options.children.forEach(child => element.addChildElement(child));
        this.root.push(element);
    }
}
// Simple Tokenizer
type TokenType = 'CMD' | 'TEXT' | 'LBRACE' | 'RBRACE' | 'SUP' | 'SUB' | 'SYMBOL';
interface Token { type: TokenType; value: string }

const tokenize = (latex: string): Token[] => {
    const tokens: Token[] = [];
    let i = 0;
    while (i < latex.length) {
        const char = latex[i];
        if (char === '\\') {
            // Command
            const end = latex.slice(i + 1).search(/[^a-zA-Z]/);
            const cmd = end === -1 ? latex.slice(i + 1) : latex.slice(i + 1, i + 1 + end);
            tokens.push({ type: 'CMD', value: cmd });
            i += 1 + cmd.length;
        } else if (char === '{') {
            tokens.push({ type: 'LBRACE', value: '{' });
            i++;
        } else if (char === '}') {
            tokens.push({ type: 'RBRACE', value: '}' });
            i++;
        } else if (char === '^') {
            tokens.push({ type: 'SUP', value: '^' });
            i++;
        } else if (char === '_') {
            tokens.push({ type: 'SUB', value: '_' });
            i++;
        } else if (/\s/.test(char)) {
            i++; // skip whitespace
        } else {
            // Text or Symbol
            tokens.push({ type: 'TEXT', value: char });
            i++;
        }
    }
    return tokens;
};

// Parser
export const latexToDocxMath = (latex: string): Math => {
    // 1. Tokenize
    const tokens = tokenize(latex);

    // 2. Parse Tokens into Docx Math Children
    const children: any[] = []; // Math children
    let i = 0;

    const parseGroup = (): any[] => {
        const group: any[] = [];
        if (tokens[i]?.type === 'LBRACE') {
            i++; // eat {
            while (i < tokens.length && tokens[i].type !== 'RBRACE') {
                group.push(...parseToken());
            }
            if (i < tokens.length) i++; // eat }
        } else {
            group.push(...parseToken());
        }
        return group;
    };

    const parseToken = (): any[] => {
        if (i >= tokens.length) return [];
        const t = tokens[i];

        if (t.type === 'TEXT') {
            i++;
            return [new TextRun(t.value)];
        }

        if (t.type === 'CMD') {
            i++;
            // Handle known commands
            if (t.value === 'vec') {
                const inner = parseGroup();
                return [new MathAccent({ children: inner, accent: "→" })];
            }
            if (t.value === 'hat') {
                const inner = parseGroup();
                return [new MathAccent({ children: inner, accent: "^" })];
            }
            if (t.value === 'bar') {
                const inner = parseGroup();
                return [new MathAccent({ children: inner, accent: "‾" })];
            }
            if (t.value === 'frac') {
                const num = parseGroup();
                const den = parseGroup();
                return [new MathFraction({ numerator: num, denominator: den })];
            }
            if (t.value === 'times') return [new TextRun("×")];
            if (t.value === 'cdot') return [new TextRun("·")];
            if (t.value === 'circ') return [new TextRun("°")];
            if (t.value === 'alpha') return [new TextRun("α")];
            if (t.value === 'beta') return [new TextRun("β")];
            if (t.value === 'theta') return [new TextRun("θ")];
            if (t.value === 'pi') return [new TextRun("π")];
            if (t.value === 'infty') return [new TextRun("∞")];
            if (t.value === 'approx') return [new TextRun("≈")];

            // Add more generic mapping or just text run for unknowns
            return [new TextRun(t.value)];
        }

        if (t.type === 'SUP') {
            i++;
            const script = parseGroup();
            const prev = children.pop();
            if (prev) {
                return [new MathSuperScript({ children: [prev], superScript: script })];
            }
            return script;
        }

        if (t.type === 'SUB') {
            i++;
            const script = parseGroup();
            const prev = children.pop();
            if (prev) {
                return [new MathSubScript({ children: [prev], subScript: script })];
            }
            // If no previous, maybe it's a sub on empty (like indices)
            return script;
        }

        // Skip unknown
        i++;
        return [];
    };

    // Main Loop
    while (i < tokens.length) {
        const nodes = parseToken();
        children.push(...nodes);
    }

    return new Math({
        children: children
    });
};
