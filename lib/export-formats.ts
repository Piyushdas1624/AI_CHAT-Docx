import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';

/**
 * Export markdown content to Excel (.xlsx)
 * Parses tables, lists, and structured content into editable spreadsheet format
 */
export const exportToExcel = async (markdown: string, filename: string = "document.xlsx") => {
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'AI-Doc Converter';
    workbook.created = new Date();

    // Main content sheet
    const contentSheet = workbook.addWorksheet('Content', {
        properties: { tabColor: { argb: '4472C4' } }
    });

    // Tables sheet (if any tables found)
    const tablesSheet = workbook.addWorksheet('Tables', {
        properties: { tabColor: { argb: '70AD47' } }
    });

    // Parse markdown
    const lines = markdown.split('\n');
    let contentRow = 1;
    let tableRow = 1;
    let inTable = false;
    let tableData: string[][] = [];
    let tableCount = 0;

    // Style definitions
    const headerStyle: Partial<ExcelJS.Style> = {
        font: { bold: true, size: 14, color: { argb: '1F4E79' } },
        fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'D6DCE4' } },
        alignment: { horizontal: 'left', vertical: 'middle' }
    };

    const h1Style: Partial<ExcelJS.Style> = {
        font: { bold: true, size: 16, color: { argb: '1F4E79' } },
        alignment: { horizontal: 'left', vertical: 'middle' }
    };

    const h2Style: Partial<ExcelJS.Style> = {
        font: { bold: true, size: 14, color: { argb: '2E75B6' } },
        alignment: { horizontal: 'left', vertical: 'middle' }
    };

    const normalStyle: Partial<ExcelJS.Style> = {
        font: { size: 11 },
        alignment: { horizontal: 'left', vertical: 'middle', wrapText: true }
    };

    // Set column widths for content sheet
    contentSheet.getColumn(1).width = 15;
    contentSheet.getColumn(2).width = 80;

    // Add header row
    const titleRow = contentSheet.addRow(['Type', 'Content']);
    titleRow.eachCell(cell => {
        Object.assign(cell, { style: headerStyle });
    });
    contentRow++;

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const trimmed = line.trim();

        // Check for table
        if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
            if (!inTable) {
                inTable = true;
                tableData = [];
                tableCount++;
            }

            // Skip separator row (|---|---|)
            if (!/^\|[\s\-:|]+\|$/.test(trimmed)) {
                const cells = trimmed
                    .slice(1, -1) // Remove leading/trailing pipes
                    .split('|')
                    .map(cell => cleanMarkdown(cell.trim()));
                tableData.push(cells);
            }
            continue;
        }

        // End of table
        if (inTable && !trimmed.startsWith('|')) {
            inTable = false;

            // Add table to Tables sheet
            if (tableData.length > 0) {
                // Table header label
                const labelRow = tablesSheet.addRow([`Table ${tableCount}`]);
                labelRow.getCell(1).style = h2Style as ExcelJS.Style;
                tableRow++;

                const maxCols = Math.max(...tableData.map(r => r.length));

                // Set column widths
                for (let c = 1; c <= maxCols; c++) {
                    if (!tablesSheet.getColumn(c).width || tablesSheet.getColumn(c).width! < 20) {
                        tablesSheet.getColumn(c).width = 25;
                    }
                }

                // Add table data
                tableData.forEach((row, rowIdx) => {
                    const excelRow = tablesSheet.addRow(row);

                    if (rowIdx === 0) {
                        // Header row styling
                        excelRow.eachCell(cell => {
                            cell.style = {
                                font: { bold: true, color: { argb: 'FFFFFF' } },
                                fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: '4472C4' } },
                                alignment: { horizontal: 'center', vertical: 'middle' },
                                border: {
                                    top: { style: 'thin' },
                                    left: { style: 'thin' },
                                    bottom: { style: 'thin' },
                                    right: { style: 'thin' }
                                }
                            } as ExcelJS.Style;
                        });
                    } else {
                        // Data row styling
                        excelRow.eachCell(cell => {
                            cell.style = {
                                alignment: { horizontal: 'left', vertical: 'middle' },
                                border: {
                                    top: { style: 'thin', color: { argb: 'D0D0D0' } },
                                    left: { style: 'thin', color: { argb: 'D0D0D0' } },
                                    bottom: { style: 'thin', color: { argb: 'D0D0D0' } },
                                    right: { style: 'thin', color: { argb: 'D0D0D0' } }
                                }
                            } as ExcelJS.Style;
                        });
                    }
                    tableRow++;
                });

                // Add spacing
                tablesSheet.addRow([]);
                tableRow++;

                // Also add reference in content sheet
                contentSheet.addRow(['Table', `See "Tables" sheet - Table ${tableCount}`]);
                contentRow++;
            }
            tableData = [];
        }

        // Skip empty lines in content
        if (!trimmed) continue;

        // Parse different content types
        let type = 'Text';
        let content = trimmed;
        let style = normalStyle;

        if (trimmed.startsWith('# ')) {
            type = 'H1';
            content = cleanMarkdown(trimmed.slice(2));
            style = h1Style;
        } else if (trimmed.startsWith('## ')) {
            type = 'H2';
            content = cleanMarkdown(trimmed.slice(3));
            style = h2Style;
        } else if (trimmed.startsWith('### ')) {
            type = 'H3';
            content = cleanMarkdown(trimmed.slice(4));
            style = { font: { bold: true, size: 12 } };
        } else if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
            type = 'List';
            content = '• ' + cleanMarkdown(trimmed.slice(2));
        } else if (/^\d+\.\s/.test(trimmed)) {
            type = 'List';
            content = cleanMarkdown(trimmed);
        } else if (trimmed.startsWith('> ')) {
            type = 'Quote';
            content = cleanMarkdown(trimmed.slice(2));
            style = { font: { italic: true, color: { argb: '666666' } } };
        } else if (trimmed.startsWith('```')) {
            type = 'Code';
            // Collect code block
            let code = '';
            i++;
            while (i < lines.length && !lines[i].trim().startsWith('```')) {
                code += lines[i] + '\n';
                i++;
            }
            content = code.trim();
            style = { font: { name: 'Consolas', size: 10 } };
        } else if (trimmed.match(/^\$\$[\s\S]*\$\$$/)) {
            type = 'Math';
            content = cleanLatex(trimmed.slice(2, -2));
        } else if (trimmed.includes('$') && trimmed.match(/\$[^$]+\$/)) {
            type = 'Math';
            content = cleanLatex(trimmed);
        } else {
            content = cleanMarkdown(trimmed);
        }

        const row = contentSheet.addRow([type, content]);
        row.getCell(1).style = { font: { bold: true, color: { argb: '666666' } } } as ExcelJS.Style;
        row.getCell(2).style = style as ExcelJS.Style;
        row.getCell(2).alignment = { wrapText: true };
        contentRow++;
    }

    // Handle any remaining table
    if (inTable && tableData.length > 0) {
        const labelRow = tablesSheet.addRow([`Table ${tableCount}`]);
        labelRow.getCell(1).style = h2Style as ExcelJS.Style;

        tableData.forEach((row, rowIdx) => {
            const excelRow = tablesSheet.addRow(row);
            if (rowIdx === 0) {
                excelRow.eachCell(cell => {
                    cell.style = {
                        font: { bold: true, color: { argb: 'FFFFFF' } },
                        fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: '4472C4' } },
                        alignment: { horizontal: 'center' },
                        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } }
                    } as ExcelJS.Style;
                });
            }
        });
    }

    // If no tables, remove the empty sheet
    if (tableCount === 0) {
        workbook.removeWorksheet(tablesSheet.id);
    }

    // Generate and save
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    });
    saveAs(blob, filename);
};

/**
 * Clean markdown formatting for plain text
 */
function cleanMarkdown(text: string): string {
    return text
        .replace(/\*\*([^*]+)\*\*/g, '$1')  // Bold
        .replace(/\*([^*]+)\*/g, '$1')       // Italic
        .replace(/~~([^~]+)~~/g, '$1')       // Strikethrough
        .replace(/`([^`]+)`/g, '$1')         // Inline code
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')  // Links
        .replace(/!\[([^\]]*)\]\([^)]+\)/g, '[Image: $1]')  // Images
        .trim();
}

/**
 * Clean LaTeX for readable display
 */
function cleanLatex(text: string): string {
    return text
        .replace(/\$\$/g, '')
        .replace(/\$/g, '')
        .replace(/\\vec\{(\w)\}/g, '$1⃗')
        .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '($1/$2)')
        .replace(/\\times/g, '×')
        .replace(/\\cdot/g, '·')
        .replace(/\\sqrt\{([^}]+)\}/g, '√($1)')
        .replace(/\\alpha/g, 'α')
        .replace(/\\beta/g, 'β')
        .replace(/\\theta/g, 'θ')
        .replace(/\\pi/g, 'π')
        .replace(/\\infty/g, '∞')
        .replace(/\{|\}/g, '')
        .replace(/\\/g, '')
        .trim();
}

/**
 * Export to HTML
 */
export const exportToHtml = async (markdown: string, htmlContent: string, filename: string = "document.html") => {
    const fullHtml = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Exported Document</title>
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.css">
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            max-width: 800px;
            margin: 40px auto;
            padding: 20px;
            line-height: 1.6;
            color: #333;
        }
        h1, h2, h3 { color: #1a1a1a; margin-top: 1.5em; }
        code { background: #f4f4f4; padding: 2px 6px; border-radius: 4px; }
        pre { background: #f4f4f4; padding: 16px; border-radius: 8px; overflow-x: auto; }
        blockquote { border-left: 4px solid #ddd; margin: 0; padding-left: 20px; color: #666; }
        table { border-collapse: collapse; width: 100%; margin: 1em 0; }
        th, td { border: 1px solid #ddd; padding: 8px 12px; text-align: left; }
        th { background: #f4f4f4; }
        img { max-width: 100%; }
    </style>
</head>
<body>
${htmlContent}
</body>
</html>
`;

    const blob = new Blob([fullHtml], { type: 'text/html' });
    saveAs(blob, filename);
};

/**
 * Export to plain text
 */
export const exportToText = async (markdown: string, filename: string = "document.txt") => {
    // Clean markdown to plain text
    const text = markdown
        .replace(/^#{1,6}\s+/gm, '')  // Remove heading markers
        .replace(/\*\*([^*]+)\*\*/g, '$1')  // Bold
        .replace(/\*([^*]+)\*/g, '$1')  // Italic
        .replace(/~~([^~]+)~~/g, '$1')  // Strikethrough
        .replace(/`{3}[\s\S]*?`{3}/g, (match) => match.replace(/`{3}\w*\n?/g, ''))  // Code blocks
        .replace(/`([^`]+)`/g, '$1')  // Inline code
        .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1 ($2)')  // Links
        .replace(/!\[([^\]]*)\]\([^)]+\)/g, '[Image: $1]')  // Images
        .replace(/^\s*[-*+]\s+/gm, '• ')  // List items
        .replace(/^\s*>\s+/gm, '  ')  // Blockquotes
        .replace(/\|/g, ' | ')  // Tables
        .replace(/^[-:]+\|[-:|\s]+$/gm, '');  // Table separators

    const blob = new Blob([text], { type: 'text/plain' });
    saveAs(blob, filename);
};

/**
 * Export raw markdown
 */
export const exportToMarkdown = async (markdown: string, filename: string = "document.md") => {
    const blob = new Blob([markdown], { type: 'text/markdown' });
    saveAs(blob, filename);
};
