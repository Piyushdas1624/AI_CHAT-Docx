"use client";
import { useState, useRef, useCallback, useEffect } from 'react';
import { EditorPane } from '@/components/EditorPane';
import { PreviewPane } from '@/components/PreviewPane';
import { Toolbar } from '@/components/Toolbar';
import { Sidebar, Note } from '@/components/Sidebar';
import { FormattingToolbar } from '@/components/FormattingToolbar';
import { SettingsPanel, AppSettings, PandocStatus } from '@/components/SettingsPanel';
import { exportToDocx } from '@/lib/export';
import { exportToExcel, exportToHtml, exportToText, exportToMarkdown } from '@/lib/export-formats';
import { preprocessContent } from '@/lib/utils';
import clsx from 'clsx';
import { Toast, ToastType } from '@/components/Toast';
import { CompatibilityGuide } from '@/components/CompatibilityGuide';

const DEFAULT_CONTENT = `# Welcome to AI-Doc Converter

This powerful tool converts AI chatbot outputs into perfectly formatted, **editable documents**.

## ✨ Features

- **LaTeX Math Rendering**: $E = mc^2$ renders beautifully
- **Tables**: Fully supported and exportable
- **Code Blocks**: Syntax highlighted
- **Multiple Export Formats**: DOCX, PDF, Excel, HTML, and more!

## 📊 Sample Table

| Feature | Status | Notes |
|---------|--------|-------|
| DOCX Export | ✅ | Via Pandoc |
| PDF Export | ✅ | Via Pandoc |
| Excel Export | ✅ | Editable cells |
| Math Rendering | ✅ | KaTeX powered |

## 🧮 Math Examples

Block equation:
$$
\\vec{a} + \\vec{b} = \\vec{c}
$$

Inline math: The derivative $\\frac{d}{dx}(x^2) = 2x$ is simple.

### Code Example

\`\`\`python
def hello_world():
    print("Hello, AI-Doc Converter!")
\`\`\`

---

> 💡 **Tip**: Paste any AI chat output here and export it!
`;

// Generate unique ID
const generateId = () => Math.random().toString(36).substr(2, 9);

// Default settings
const DEFAULT_SETTINGS: AppSettings = {
  autoSave: true,
  livePreview: true,
  darkMode: true,
  mathStyle: 'mathml',
  lineSpacing: 'normal',
  previewFont: 'default'
};

export default function Home() {
  // Notes state
  const [notes, setNotes] = useState<Note[]>([
    {
      id: generateId(),
      title: 'Welcome Document',
      content: DEFAULT_CONTENT,
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ]);
  const [activeNoteId, setActiveNoteId] = useState<string | null>(notes[0]?.id || null);

  // Get current note content
  const activeNote = notes.find(n => n.id === activeNoteId);
  const content = activeNote?.content || '';

  // UI state
  const [activeTab, setActiveTab] = useState<'editor' | 'preview'>('editor');
  const [isExporting, setIsExporting] = useState(false);
  const [showSidebar, setShowSidebar] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [showCompatibility, setShowCompatibility] = useState(false);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [pandocStatus, setPandocStatus] = useState<PandocStatus | null>(null);

  // Debounced preview content (for live preview toggle)
  const [previewContent, setPreviewContent] = useState(content);

  const editorRef = useRef<HTMLTextAreaElement>(null);

  // Toast State
  const [toast, setToast] = useState<{ msg: string, type: ToastType, visible: boolean }>({
    msg: '', type: 'info', visible: false
  });

  const showToast = (msg: string, type: ToastType = 'info') => {
    setToast({ msg, type, visible: true });
  };

  // Apply dark mode class to document
  useEffect(() => {
    if (settings.darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [settings.darkMode]);

  // Check Pandoc status on mount
  useEffect(() => {
    checkPandocStatus();
  }, []);

  const checkPandocStatus = async () => {
    try {
      const response = await fetch('/api/convert');
      const data = await response.json();
      setPandocStatus(data.pandoc || data);
    } catch {
      setPandocStatus({ available: false, message: 'Failed to check Pandoc status' });
    }
  };

  // Live preview update with debounce
  useEffect(() => {
    if (settings.livePreview) {
      const timer = setTimeout(() => {
        setPreviewContent(content);
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [content, settings.livePreview]);

  // Update preview when live preview is disabled (only on blur or explicit action)
  const updatePreview = () => {
    if (!settings.livePreview) {
      setPreviewContent(content);
    }
  };

  // Update note content
  const setContent = (newContent: string) => {
    if (!activeNoteId) return;

    setNotes(prev => prev.map(note =>
      note.id === activeNoteId
        ? {
          ...note,
          content: newContent,
          updatedAt: new Date(),
          title: extractTitle(newContent)
        }
        : note
    ));
  };

  // Extract title from content
  const extractTitle = (content: string): string => {
    const firstLine = content.split('\n')[0] || '';
    const title = firstLine.replace(/^#+\s*/, '').trim();
    return title || 'Untitled Note';
  };

  // Note management
  const handleNewNote = () => {
    const newNote: Note = {
      id: generateId(),
      title: 'Untitled Note',
      content: '',
      createdAt: new Date(),
      updatedAt: new Date()
    };
    setNotes(prev => [newNote, ...prev]);
    setActiveNoteId(newNote.id);
    showToast('New note created', 'success');
  };

  const handleDeleteNote = (id: string) => {
    if (notes.length <= 1) {
      showToast('Cannot delete the last note', 'error');
      return;
    }

    setNotes(prev => prev.filter(n => n.id !== id));
    if (activeNoteId === id) {
      setActiveNoteId(notes.find(n => n.id !== id)?.id || null);
    }
    showToast('Note deleted', 'info');
  };

  // Formatting handler - fixed implementation
  const handleFormat = (type: 'wrap' | 'prefix' | 'insert', data: { before?: string; after?: string; prefix?: string; text?: string }) => {
    const textarea = editorRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = content;
    let newContent = text;
    let newCursorPos = start;

    if (type === 'wrap' && data.before && data.after) {
      const selectedText = text.slice(start, end) || 'text';
      newContent = text.slice(0, start) + data.before + selectedText + data.after + text.slice(end);
      newCursorPos = start + data.before.length + selectedText.length + data.after.length;
    } else if (type === 'prefix' && data.prefix) {
      // Find the start of the current line
      const lineStart = text.lastIndexOf('\n', start - 1) + 1;
      newContent = text.slice(0, lineStart) + data.prefix + text.slice(lineStart);
      newCursorPos = start + data.prefix.length;
    } else if (type === 'insert' && data.text) {
      newContent = text.slice(0, start) + data.text + text.slice(end);
      newCursorPos = start + data.text.length;
    }

    setContent(newContent);

    // Restore focus and cursor position
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(newCursorPos, newCursorPos);
    }, 0);
  };

  const handleClear = () => {
    if (confirm('Are you sure you want to clear all content?')) {
      setContent('');
      showToast('Content cleared', 'info');
    }
  };

  const handlePasteFromClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      const textarea = editorRef.current;
      if (textarea) {
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const newContent = content.slice(0, start) + text + content.slice(end);
        setContent(newContent);
        showToast('Content pasted', 'success');
      }
    } catch {
      showToast('Failed to paste from clipboard', 'error');
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    showToast("Document copied to clipboard!", 'success');
  };

  const handlePrint = () => {
    window.print();
  };

  const handlePaste = (text: string) => {
    const hasLatexBlock = /\$\$[\s\S]*?\$\$/.test(text) || /\\\[[\s\S]*?\\\]/.test(text);
    const hasLatexInline = /\$[^$]+\$/.test(text) || /\\\([\s\S]*\\\)/.test(text);
    const hasCitations = /\[\d+\]/.test(text) || /【\d+:\d+†source】/.test(text);

    if (hasLatexBlock || hasLatexInline || hasCitations) {
      let msg = "AI Content Detected";
      if (hasCitations) msg += " (with Citations)";
      else if (hasLatexBlock) msg += " (with Math)";
      showToast(msg, 'info');
    }
  };

  // Export handlers
  const handleExportDocx = async () => {
    setIsExporting(true);

    try {
      const processed = preprocessContent(content);

      const response = await fetch('/api/convert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          markdown: processed,
          filename: `${activeNote?.title || 'document'}.docx`
        })
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${activeNote?.title || 'document'}.docx`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showToast("✅ Exported via Pandoc (perfect formatting)", 'success');
      } else {
        const errorData = await response.json().catch(() => ({}));

        if (response.status === 503) {
          showToast("⚠️ Pandoc not found. Using basic export...", 'info');
          await exportToDocx(content);
          showToast("📄 Exported using fallback (install Pandoc for better results)", 'success');
        } else {
          throw new Error(errorData.error || 'Conversion failed');
        }
      }
    } catch (error: any) {
      console.error('Export error:', error);
      try {
        await exportToDocx(content);
        showToast("📄 Exported using basic mode", 'info');
      } catch (fallbackError) {
        showToast("❌ Export failed: " + (error.message || 'Unknown error'), 'error');
      }
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportExcel = async () => {
    setIsExporting(true);
    try {
      await exportToExcel(content, `${activeNote?.title || 'document'}.xlsx`);
      showToast("✅ Excel file exported!", 'success');
    } catch (error: any) {
      showToast("❌ Excel export failed: " + error.message, 'error');
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportHtml = async () => {
    try {
      const previewElement = document.getElementById('preview-content');
      const htmlContent = previewElement?.innerHTML || '<p>No content</p>';
      await exportToHtml(content, htmlContent, `${activeNote?.title || 'document'}.html`);
      showToast("✅ HTML file exported!", 'success');
    } catch (error: any) {
      showToast("❌ HTML export failed: " + error.message, 'error');
    }
  };

  const handleExportText = async () => {
    await exportToText(content, `${activeNote?.title || 'document'}.txt`);
    showToast("✅ Text file exported!", 'success');
  };

  const handleExportMarkdown = async () => {
    await exportToMarkdown(content, `${activeNote?.title || 'document'}.md`);
    showToast("✅ Markdown file exported!", 'success');
  };

  return (

    <div className={clsx("flex h-screen", settings.darkMode ? "dark" : "")}>
      <style jsx global>{`
        .dark body { background: #0f172a; }
      `}</style>

      <Toast
        message={toast.msg}
        type={toast.type}
        isVisible={toast.visible}
        onClose={() => setToast(prev => ({ ...prev, visible: false }))}
      />

      <SettingsPanel
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        settings={settings}
        onSettingsChange={setSettings}
        pandocStatus={pandocStatus}
        onRefreshPandocStatus={checkPandocStatus}
      />

      <CompatibilityGuide
        isOpen={showCompatibility}
        onClose={() => setShowCompatibility(false)}
      />

      {/* Sidebar */}
      {showSidebar && (
        <Sidebar
          notes={notes}
          activeNoteId={activeNoteId}
          onSelectNote={setActiveNoteId}
          onNewNote={handleNewNote}
          onDeleteNote={handleDeleteNote}
          currentContent={content}
        />
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col bg-gray-50 dark:bg-slate-900 min-w-0">
        <Toolbar
          onCopy={handleCopy}
          onExportDocx={handleExportDocx}

          onExportExcel={handleExportExcel}
          onExportHtml={handleExportHtml}
          onExportText={handleExportText}
          onExportMarkdown={handleExportMarkdown}
          onPrint={handlePrint}
          isDarkMode={settings.darkMode}
          onToggleDarkMode={() => setSettings(prev => ({ ...prev, darkMode: !prev.darkMode }))}
          onOpenSettings={() => setShowSettings(true)}
          onOpenCompatibility={() => setShowCompatibility(true)}
          pandocStatus={pandocStatus}
        />

        {/* Formatting Toolbar */}
        <FormattingToolbar
          onFormat={handleFormat}
          onClear={handleClear}
          onPaste={handlePasteFromClipboard}
        />

        {/* Mobile Tabs */}
        <div className="md:hidden flex border-b border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 no-print">
          <button
            className={clsx("flex-1 py-3 text-sm font-medium", activeTab === 'editor' ? "text-blue-600 border-b-2 border-blue-600" : "text-gray-500 dark:text-slate-400")}
            onClick={() => setActiveTab('editor')}
          >
            Editor
          </button>
          <button
            className={clsx("flex-1 py-3 text-sm font-medium", activeTab === 'preview' ? "text-blue-600 border-b-2 border-blue-600" : "text-gray-500 dark:text-slate-400")}
            onClick={() => { setActiveTab('preview'); updatePreview(); }}
          >
            Preview
          </button>
        </div>

        <main className="flex-1 flex overflow-hidden relative">
          {/* Editor Pane (Left) */}
          <div className={clsx(
            "h-full border-r border-gray-200 dark:border-slate-700 no-print transition-all duration-300",
            "md:w-1/2 md:block",
            activeTab === 'editor' ? "w-full block" : "hidden"
          )}>
            <EditorPane
              ref={editorRef}
              value={content}
              onChange={setContent}
              onPaste={handlePaste}
            />
          </div>

          {/* Preview Pane (Right) */}
          <div className={clsx(
            "h-full transition-all duration-300",
            "md:w-1/2 md:block",
            activeTab === 'preview' ? "w-full block" : "hidden"
          )}>
            <PreviewPane content={settings.livePreview ? content : previewContent} />
          </div>
        </main>

        {/* Loading overlay */}
        {isExporting && (
          <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-2xl flex items-center gap-4">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <span className="text-gray-700 dark:text-slate-200 font-medium">Generating document...</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
