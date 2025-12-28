/**
 * MathML to OMML (Office Math Markup Language) Converter
 * This converts the MathML output from Temml into Word's native math format.
 */

// OMML namespace
const OMML_NS = 'http://schemas.openxmlformats.org/officeDocument/2006/math';

interface OmmlNode {
    tag: string;
    attrs?: Record<string, string>;
    children?: (OmmlNode | string)[];
}

// Helper to create OMML nodes
const omml = (tag: string, attrs?: Record<string, string>, children?: (OmmlNode | string)[]): OmmlNode => ({
    tag: `m:${tag}`,
    attrs,
    children
});

// Convert OMML tree to XML string
const ommlToXml = (node: OmmlNode | string, indent = ''): string => {
    if (typeof node === 'string') return node;

    const { tag, attrs, children } = node;
    const attrStr = attrs ? Object.entries(attrs).map(([k, v]) => ` ${k}="${v}"`).join('') : '';

    if (!children || children.length === 0) {
        return `${indent}<${tag}${attrStr}/>`;
    }

    const childrenXml = children.map(c => ommlToXml(c, indent + '  ')).join('\n');
    return `${indent}<${tag}${attrStr}>\n${childrenXml}\n${indent}</${tag}>`;
};

// Parse MathML string to DOM
const parseMathML = (mathmlString: string): Document => {
    const parser = new DOMParser();
    return parser.parseFromString(mathmlString, 'application/xml');
};

// Map MathML elements to OMML
const convertElement = (el: Element): OmmlNode | string | null => {
    const tagName = el.tagName.toLowerCase().replace('math:', '');

    switch (tagName) {
        case 'math':
            return omml('oMath', {}, convertChildren(el));

        case 'mrow':
            // mrow is just a grouping, convert children directly
            return omml('r', {}, convertChildren(el));

        case 'mi': // identifier (variable)
        case 'mn': // number
        case 'mo': // operator
            const text = el.textContent || '';
            return omml('r', {}, [
                omml('t', {}, [text])
            ]);

        case 'msup': // superscript
            const supBase = el.children[0];
            const supScript = el.children[1];
            return omml('sSup', {}, [
                omml('sSupPr', {}, [omml('ctrlPr', {})]),
                omml('e', {}, supBase ? [convertElement(supBase)].filter(Boolean) as (OmmlNode | string)[] : []),
                omml('sup', {}, supScript ? [convertElement(supScript)].filter(Boolean) as (OmmlNode | string)[] : [])
            ]);

        case 'msub': // subscript
            const subBase = el.children[0];
            const subScript = el.children[1];
            return omml('sSub', {}, [
                omml('sSubPr', {}, [omml('ctrlPr', {})]),
                omml('e', {}, subBase ? [convertElement(subBase)].filter(Boolean) as (OmmlNode | string)[] : []),
                omml('sub', {}, subScript ? [convertElement(subScript)].filter(Boolean) as (OmmlNode | string)[] : [])
            ]);

        case 'mfrac': // fraction
            const num = el.children[0];
            const den = el.children[1];
            return omml('f', {}, [
                omml('fPr', {}, [omml('ctrlPr', {})]),
                omml('num', {}, num ? [convertElement(num)].filter(Boolean) as (OmmlNode | string)[] : []),
                omml('den', {}, den ? [convertElement(den)].filter(Boolean) as (OmmlNode | string)[] : [])
            ]);

        case 'msqrt': // square root
            return omml('rad', {}, [
                omml('radPr', {}, [
                    omml('degHide', { 'm:val': '1' }),
                    omml('ctrlPr', {})
                ]),
                omml('deg', {}),
                omml('e', {}, convertChildren(el))
            ]);

        case 'mover': // over accent (like vectors)
            const overBase = el.children[0];
            const overAccent = el.children[1];
            const accentChar = overAccent?.textContent || '→';
            return omml('acc', {}, [
                omml('accPr', {}, [
                    omml('chr', { 'm:val': accentChar }),
                    omml('ctrlPr', {})
                ]),
                omml('e', {}, overBase ? [convertElement(overBase)].filter(Boolean) as (OmmlNode | string)[] : [])
            ]);

        case 'munder': // under element
            const underBase = el.children[0];
            const underScript = el.children[1];
            return omml('limLow', {}, [
                omml('limLowPr', {}, [omml('ctrlPr', {})]),
                omml('e', {}, underBase ? [convertElement(underBase)].filter(Boolean) as (OmmlNode | string)[] : []),
                omml('lim', {}, underScript ? [convertElement(underScript)].filter(Boolean) as (OmmlNode | string)[] : [])
            ]);

        case 'mtext': // text
            return omml('r', {}, [
                omml('rPr', {}, [omml('nor', {})]),
                omml('t', {}, [el.textContent || ''])
            ]);

        case 'mspace': // space
            return omml('r', {}, [omml('t', {}, [' '])]);

        case 'mtable': // table/matrix
            const rows = Array.from(el.children).filter(c => c.tagName.toLowerCase() === 'mtr');
            return omml('m', {}, [
                omml('mPr', {}, [
                    omml('mcs', {}, [
                        omml('mc', {}, [
                            omml('mcPr', {}, [
                                omml('count', { 'm:val': String(rows[0]?.children.length || 1) }),
                                omml('mcJc', { 'm:val': 'center' })
                            ])
                        ])
                    ]),
                    omml('ctrlPr', {})
                ]),
                ...rows.map(row => omml('mr', {},
                    Array.from(row.children).map(cell =>
                        omml('e', {}, convertChildren(cell))
                    )
                ))
            ]);

        case 'mtr': // table row
        case 'mtd': // table cell
            return omml('e', {}, convertChildren(el));

        case 'mfenced': // parentheses/brackets
            const open = el.getAttribute('open') || '(';
            const close = el.getAttribute('close') || ')';
            return omml('d', {}, [
                omml('dPr', {}, [
                    omml('begChr', { 'm:val': open }),
                    omml('endChr', { 'm:val': close }),
                    omml('ctrlPr', {})
                ]),
                omml('e', {}, convertChildren(el))
            ]);

        case 'semantics':
        case 'annotation':
            // Skip semantic annotations
            if (tagName === 'annotation') return null;
            return convertChildren(el)[0] || null;

        default:
            // For unknown elements, try to convert children
            console.warn(`Unknown MathML element: ${tagName}`);
            return omml('r', {}, convertChildren(el));
    }
};

const convertChildren = (el: Element): (OmmlNode | string)[] => {
    const result: (OmmlNode | string)[] = [];
    for (const child of Array.from(el.childNodes)) {
        if (child.nodeType === Node.ELEMENT_NODE) {
            const converted = convertElement(child as Element);
            if (converted) result.push(converted);
        } else if (child.nodeType === Node.TEXT_NODE) {
            const text = child.textContent?.trim();
            if (text) result.push(text);
        }
    }
    return result;
};

/**
 * Convert MathML string to OMML XML string
 */
export const mathmlToOmml = (mathmlString: string): string => {
    try {
        const doc = parseMathML(mathmlString);
        const mathElement = doc.querySelector('math');
        if (!mathElement) {
            throw new Error('No math element found in MathML');
        }

        const ommlTree = convertElement(mathElement);
        if (!ommlTree || typeof ommlTree === 'string') {
            throw new Error('Failed to convert MathML to OMML');
        }

        return ommlToXml(ommlTree);
    } catch (error) {
        console.error('MathML to OMML conversion error:', error);
        throw error;
    }
};

/**
 * Create a complete OMML paragraph for embedding in DOCX
 */
export const createOmmlParagraph = (mathmlString: string): string => {
    const ommlContent = mathmlToOmml(mathmlString);
    return `
        <m:oMathPara xmlns:m="${OMML_NS}">
            ${ommlContent}
        </m:oMathPara>
    `;
};
