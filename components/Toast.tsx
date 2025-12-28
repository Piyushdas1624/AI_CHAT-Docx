"use client";
import React, { useEffect, useState } from 'react';
import { CheckCircle, AlertCircle, X } from 'lucide-react';
import clsx from 'clsx';

export type ToastType = 'success' | 'info' | 'error';

interface ToastProps {
    message: string;
    type?: ToastType;
    isVisible: boolean;
    onClose: () => void;
}

export function Toast({ message, type = 'info', isVisible, onClose }: ToastProps) {
    useEffect(() => {
        if (isVisible) {
            const timer = setTimeout(onClose, 3000);
            return () => clearTimeout(timer);
        }
    }, [isVisible, onClose]);

    return (
        <div className={clsx(
            "fixed bottom-4 right-4 z-50 flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg transition-all duration-300 transform",
            isVisible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0 pointer-events-none",
            type === 'success' && "bg-green-600 text-white",
            type === 'info' && "bg-blue-600 text-white",
            type === 'error' && "bg-red-600 text-white"
        )}>
            {type === 'success' && <CheckCircle size={20} />}
            {type === 'info' && <CheckCircle size={20} />}
            {type === 'error' && <AlertCircle size={20} />}

            <span className="font-medium text-sm">{message}</span>

            <button onClick={onClose} className="p-1 hover:bg-white/20 rounded-full transition-colors">
                <X size={16} />
            </button>
        </div>
    );
}
