"use client";

import { useEffect } from "react";
import { AlertCircle, X } from "lucide-react";

interface ToastProps {
  message: string;
  onClose: () => void;
  duration?: number;
}

export default function Toast({ message, onClose, duration = 5000 }: ToastProps) {
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(onClose, duration);
    return () => clearTimeout(t);
  }, [message, duration, onClose]);

  if (!message) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex items-start gap-3 max-w-sm w-full bg-dark-700 border border-red-500/30 rounded-2xl shadow-2xl px-4 py-3 animate-fade-in">
      <AlertCircle size={16} className="text-red-400 mt-0.5 flex-shrink-0" />
      <p className="text-sm text-white/80 flex-1 leading-snug">{message}</p>
      <button
        onClick={onClose}
        className="text-white/30 hover:text-white transition-colors flex-shrink-0"
      >
        <X size={14} />
      </button>
    </div>
  );
}
