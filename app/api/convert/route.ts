import { NextRequest, NextResponse } from 'next/server';
import { spawn } from 'child_process';
import { writeFile, unlink, readFile } from 'fs/promises';
import { join } from 'path';
import { tmpdir } from 'os';
import { randomUUID } from 'crypto';

/**
 * API Route: POST /api/convert
 * 
 * Converts Markdown (with LaTeX math) to DOCX using Pandoc.
 * Pandoc must be installed on the system for this to work.
 * 
 * Request body: { markdown: string, filename?: string }
 * Response: DOCX file blob
 */
export async function POST(request: NextRequest) {
    const tempDir = tmpdir();
    const id = randomUUID();
    const inputPath = join(tempDir, `${id}.md`);

    try {
        // Parse request
        const body = await request.json();
        const { markdown, filename = 'document.docx', format = 'docx' } = body;

        if (!markdown || typeof markdown !== 'string') {
            return NextResponse.json(
                { error: 'Missing or invalid markdown content' },
                { status: 400 }
            );
        }

        // We only support DOCX export now
        const outputExt = '.docx';
        const outputPath = join(tempDir, `${id}${outputExt}`);

        // Write markdown to temp file
        await writeFile(inputPath, markdown, 'utf-8');

        // Run Pandoc (DOCX only)
        const result = await runPandoc(inputPath, outputPath);




        if (!result.success) {
            return NextResponse.json(
                { error: 'Pandoc conversion failed', details: result.error },
                { status: 500 }
            );
        }


        // Read the generated file
        const fileBuffer = await readFile(outputPath);

        // Cleanup temp files
        await Promise.all([
            unlink(inputPath).catch(() => { }),
            unlink(outputPath).catch(() => { })
        ]);

        // Return file with appropriate content type
        const contentType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

        return new NextResponse(fileBuffer, {
            status: 200,
            headers: {
                'Content-Type': contentType,
                'Content-Disposition': `attachment; filename="${filename}"`,
                'Content-Length': fileBuffer.length.toString()
            }
        });

    } catch (error: any) {
        // Cleanup on error
        await unlink(inputPath).catch(() => { });
        // Note: outputPath may not be defined if error occurred before it was set

        console.error('Conversion error:', error);

        // Check if Pandoc is not installed
        if (error.code === 'ENOENT' || error.message?.includes('pandoc')) {
            return NextResponse.json({
                error: 'Pandoc is not installed',
                details: 'Please install Pandoc from https://pandoc.org/installing.html',
                installInstructions: {
                    windows: 'winget install pandoc',
                    mac: 'brew install pandoc',
                    linux: 'sudo apt install pandoc'
                }
            }, { status: 503 });
        }

        return NextResponse.json(
            { error: 'Internal server error', details: error.message },
            { status: 500 }
        );
    }
}

/**
 * Run Pandoc to convert markdown to docx or pdf
 */
function runPandoc(inputPath: string, outputPath: string, isPdf: boolean = false): Promise<{ success: boolean; error?: string }> {
    return new Promise((resolve) => {
        // Build args based on output format
        const args = [
            inputPath,
            '-o', outputPath,
            '--from', 'markdown+tex_math_dollars+tex_math_single_backslash',
            '--standalone',
            '--to', 'docx',
            '--mathml'
        ];




        // Try to find Pandoc in common locations
        const pandocPaths = [
            'pandoc',  // System PATH
            'C:\\Users\\piklu\\AppData\\Local\\Pandoc\\pandoc.exe',  // Windows user install
            '/usr/bin/pandoc',  // Linux
            '/usr/local/bin/pandoc',  // macOS Homebrew
            process.env.PANDOC_PATH || ''  // Custom env var
        ].filter(Boolean);

        let lastError = '';
        let attemptIndex = 0;

        const tryNextPath = () => {
            if (attemptIndex >= pandocPaths.length) {
                resolve({ success: false, error: lastError || 'Pandoc not found in any expected location' });
                return;
            }

            const pandocPath = pandocPaths[attemptIndex];
            attemptIndex++;

            const pandoc = spawn(pandocPath, args, {
                shell: true,
                windowsHide: true,
                // No need for custom path or env since we only do DOCX
            });



            let stderr = '';

            pandoc.stderr.on('data', (data) => {
                stderr += data.toString();
            });

            pandoc.on('error', (error) => {
                lastError = error.message;
                tryNextPath();  // Try next path
            });

            pandoc.on('close', (code) => {
                if (code === 0) {
                    resolve({ success: true });
                } else if (code === null || stderr.includes('not recognized') || stderr.includes('not found')) {
                    lastError = stderr || `Pandoc at ${pandocPath} failed`;
                    tryNextPath();  // Try next path
                } else {
                    console.error('Pandoc conversion error:', stderr);
                    resolve({ success: false, error: stderr || `Pandoc exited with code ${code}` });
                }
            });
        };

        tryNextPath();
    });
}

/**
 * GET handler to check if Pandoc and LaTeX are available
 */
export async function GET() {
    // Check Pandoc
    const pandocPaths = [
        'pandoc',  // System PATH
        'C:\\Users\\piklu\\AppData\\Local\\Pandoc\\pandoc.exe',  // Windows user install
        '/usr/bin/pandoc',  // Linux
        '/usr/local/bin/pandoc',  // macOS Homebrew
        process.env.PANDOC_PATH || ''
    ].filter(Boolean);

    let pandocResult = {
        available: false,
        version: '',
        path: '',
        message: 'Pandoc is not installed'
    };

    for (const pandocPath of pandocPaths) {
        try {
            const result = await checkPandocPath(pandocPath);
            if (result.available) {
                pandocResult = {
                    available: result.available,
                    version: result.version || '',
                    path: result.path || '',
                    message: result.message
                };
                break;
            }
        } catch {
            continue;

        }
    }

    // Return combined status
    const status = pandocResult.available ? 200 : 503;
    return NextResponse.json({
        // For backward compatibility
        available: pandocResult.available,
        version: pandocResult.version,
        path: pandocResult.path,
        message: pandocResult.message,
        // New: separate status objects
        pandoc: pandocResult,
        installInstructions: {
            pandoc: {
                windows: 'winget install pandoc',
                mac: 'brew install pandoc',
                linux: 'sudo apt install pandoc'
            }
        }
    }, { status });

}


function checkPandocPath(pandocPath: string): Promise<{ available: boolean; version?: string; path?: string; message: string }> {
    return new Promise((resolve, reject) => {
        const pandoc = spawn(pandocPath, ['--version'], {
            shell: true,
            windowsHide: true
        });

        let stdout = '';
        let timedOut = false;

        const timeout = setTimeout(() => {
            timedOut = true;
            pandoc.kill();
            reject(new Error('Timeout'));
        }, 5000);

        pandoc.stdout.on('data', (data) => {
            stdout += data.toString();
        });

        pandoc.on('error', () => {
            clearTimeout(timeout);
            reject(new Error('Pandoc not found at ' + pandocPath));
        });

        pandoc.on('close', (code) => {
            clearTimeout(timeout);
            if (timedOut) return;

            if (code === 0 && stdout.includes('pandoc')) {
                const version = stdout.split('\n')[0] || 'Unknown';
                resolve({
                    available: true,
                    version: version.trim(),
                    path: pandocPath,
                    message: 'Pandoc is ready for document conversion'
                });
            } else {
                reject(new Error('Pandoc check failed'));
            }
        });
    });
}



