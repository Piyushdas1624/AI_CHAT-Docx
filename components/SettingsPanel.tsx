"use client";
import React, { useState, useEffect } from 'react';
import {
    X,
    Settings as SettingsIcon,
    Zap,
    Palette,
    Keyboard,
    FileText,
    Check,
    AlertCircle,
    RefreshCw,
    Monitor,
    Sun,
    Moon
} from 'lucide-react';
import clsx from 'clsx';

interface SettingsProps {
    isOpen: boolean;
    onClose: () => void;
    settings: AppSettings;
    onSettingsChange: (settings: AppSettings) => void;
    pandocStatus: PandocStatus | null;
    onRefreshPandocStatus: () => void;
}

export interface AppSettings {
    autoSave: boolean;
    livePreview: boolean;
    darkMode: boolean;
    mathStyle: 'native' | 'mathml';
    lineSpacing: 'compact' | 'normal' | 'relaxed';
    previewFont: 'default' | 'serif' | 'mono';
}

export interface PandocStatus {
    available: boolean;
    version?: string;
    path?: string;
    message: string;
}

const KEYBOARD_SHORTCUTS = [
    { key: 'Ctrl + B', action: 'Bold' },
    { key: 'Ctrl + I', action: 'Italic' },
    { key: 'Ctrl + S', action: 'Save (Auto-save enabled)' },
    { key: 'Ctrl + E', action: 'Export (DOCX)' },
    { key: 'Ctrl + N', action: 'New Note' },
];

export function SettingsPanel({
    isOpen,
    onClose,
    settings,
    onSettingsChange,
    pandocStatus,
    onRefreshPandocStatus
}: SettingsProps) {
    const [activeTab, setActiveTab] = useState<'general' | 'engine' | 'shortcuts'>('general');

    if (!isOpen) return null;

    const updateSetting = <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
        onSettingsChange({ ...settings, [key]: value });
    };

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[80vh] overflow-hidden flex flex-col">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-slate-700">
                    <div className="flex items-center gap-3">
                        <SettingsIcon size={24} className="text-blue-600" />
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Settings</h2>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Tabs */}
                <div className="flex border-b border-gray-200 dark:border-slate-700 px-6">
                    {[
                        { id: 'general', label: 'General', icon: Palette },
                        { id: 'engine', label: 'Export Engine', icon: Zap },
                        { id: 'shortcuts', label: 'Shortcuts', icon: Keyboard },
                    ].map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id as typeof activeTab)}
                            className={clsx(
                                "flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 -mb-px transition-colors",
                                activeTab === tab.id
                                    ? "border-blue-600 text-blue-600"
                                    : "border-transparent text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-slate-200"
                            )}
                        >
                            <tab.icon size={16} />
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6">
                    {activeTab === 'general' && (
                        <div className="space-y-6">
                            {/* Dark Mode */}
                            <SettingRow
                                label="Dark Mode"
                                description="Enable dark theme for the interface"
                            >
                                <ToggleSwitch
                                    checked={settings.darkMode}
                                    onChange={(v) => updateSetting('darkMode', v)}
                                />
                            </SettingRow>

                            {/* Auto Save */}
                            <SettingRow
                                label="Auto-Save"
                                description="Automatically save your work locally"
                            >
                                <ToggleSwitch
                                    checked={settings.autoSave}
                                    onChange={(v) => updateSetting('autoSave', v)}
                                />
                            </SettingRow>

                            {/* Live Preview */}
                            <SettingRow
                                label="Live Preview"
                                description="Update preview as you type (disable for performance)"
                            >
                                <ToggleSwitch
                                    checked={settings.livePreview}
                                    onChange={(v) => updateSetting('livePreview', v)}
                                />
                            </SettingRow>

                            {/* Line Spacing */}
                            <SettingRow
                                label="Line Spacing"
                                description="Adjust the line height in editor"
                            >
                                <select
                                    value={settings.lineSpacing}
                                    onChange={(e) => updateSetting('lineSpacing', e.target.value as AppSettings['lineSpacing'])}
                                    className="bg-gray-100 dark:bg-slate-700 border-0 rounded-lg px-3 py-2 text-sm text-gray-900 dark:text-white"
                                >
                                    <option value="compact">Compact</option>
                                    <option value="normal">Normal</option>
                                    <option value="relaxed">Relaxed</option>
                                </select>
                            </SettingRow>

                            {/* Preview Font */}
                            <SettingRow
                                label="Preview Font"
                                description="Font family for the preview pane"
                            >
                                <select
                                    value={settings.previewFont}
                                    onChange={(e) => updateSetting('previewFont', e.target.value as AppSettings['previewFont'])}
                                    className="bg-gray-100 dark:bg-slate-700 border-0 rounded-lg px-3 py-2 text-sm text-gray-900 dark:text-white"
                                >
                                    <option value="default">System Default</option>
                                    <option value="serif">Serif (Times)</option>
                                    <option value="mono">Monospace</option>
                                </select>
                            </SettingRow>
                        </div>
                    )}

                    {activeTab === 'engine' && (
                        <div className="space-y-6">
                            {/* Pandoc Status */}
                            <div className="p-4 rounded-xl bg-gray-50 dark:bg-slate-700/50 border border-gray-200 dark:border-slate-600">
                                <div className="flex items-start justify-between mb-3">
                                    <div className="flex items-center gap-3">
                                        <div className={clsx(
                                            "w-3 h-3 rounded-full",
                                            pandocStatus?.available ? "bg-green-500" : "bg-red-500"
                                        )} />
                                        <span className="font-medium text-gray-900 dark:text-white">
                                            Pandoc Engine
                                        </span>
                                    </div>
                                    <button
                                        onClick={onRefreshPandocStatus}
                                        className="p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-white hover:bg-gray-200 dark:hover:bg-slate-600 rounded-lg transition-colors"
                                    >
                                        <RefreshCw size={16} />
                                    </button>
                                </div>

                                {pandocStatus ? (
                                    <div className="space-y-2 text-sm">
                                        <div className="flex items-center gap-2">
                                            {pandocStatus.available ? (
                                                <Check size={14} className="text-green-500" />
                                            ) : (
                                                <AlertCircle size={14} className="text-red-500" />
                                            )}
                                            <span className={pandocStatus.available ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"}>
                                                {pandocStatus.available ? 'Connected' : 'Not Available'}
                                            </span>
                                        </div>
                                        {pandocStatus.version && (
                                            <div className="text-gray-600 dark:text-slate-400">
                                                Version: <code className="bg-gray-200 dark:bg-slate-600 px-1.5 py-0.5 rounded">{pandocStatus.version}</code>
                                            </div>
                                        )}
                                        {!pandocStatus.available && (
                                            <div className="mt-3 p-3 bg-amber-50 dark:bg-amber-900/20 rounded-lg text-amber-800 dark:text-amber-300 text-xs">
                                                <strong>Install Pandoc:</strong><br />
                                                Windows: <code>winget install pandoc</code><br />
                                                macOS: <code>brew install pandoc</code><br />
                                                Linux: <code>sudo apt install pandoc</code>
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <div className="text-sm text-gray-500">Loading status...</div>
                                )}
                            </div>

                            {/* Math Style */}
                            <SettingRow
                                label="Math Rendering"
                                description="How equations are rendered in Word documents"
                            >
                                <select
                                    value={settings.mathStyle}
                                    onChange={(e) => updateSetting('mathStyle', e.target.value as AppSettings['mathStyle'])}
                                    className="bg-gray-100 dark:bg-slate-700 border-0 rounded-lg px-3 py-2 text-sm text-gray-900 dark:text-white"
                                >
                                    <option value="mathml">MathML (Recommended)</option>
                                    <option value="native">Native Word Equations</option>
                                </select>
                            </SettingRow>

                        </div>
                    )}

                    {activeTab === 'shortcuts' && (
                        <div className="space-y-2">
                            {KEYBOARD_SHORTCUTS.map(shortcut => (
                                <div
                                    key={shortcut.key}
                                    className="flex items-center justify-between p-3 bg-gray-50 dark:bg-slate-700/50 rounded-lg"
                                >
                                    <span className="text-gray-600 dark:text-slate-300">{shortcut.action}</span>
                                    <kbd className="px-2.5 py-1 bg-gray-200 dark:bg-slate-600 text-gray-700 dark:text-slate-200 text-sm font-mono rounded-lg">
                                        {shortcut.key}
                                    </kbd>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

// Helper components
const SettingRow: React.FC<{
    label: string;
    description: string;
    children: React.ReactNode;
}> = ({ label, description, children }) => (
    <div className="flex items-center justify-between">
        <div>
            <div className="font-medium text-gray-900 dark:text-white">{label}</div>
            <div className="text-sm text-gray-500 dark:text-slate-400">{description}</div>
        </div>
        {children}
    </div>
);

const ToggleSwitch: React.FC<{
    checked: boolean;
    onChange: (checked: boolean) => void;
}> = ({ checked, onChange }) => (
    <button
        onClick={() => onChange(!checked)}
        className={clsx(
            "relative w-11 h-6 rounded-full transition-colors",
            checked ? "bg-blue-600" : "bg-gray-300 dark:bg-slate-600"
        )}
    >
        <div className={clsx(
            "absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform",
            checked && "translate-x-5"
        )} />
    </button>
);
