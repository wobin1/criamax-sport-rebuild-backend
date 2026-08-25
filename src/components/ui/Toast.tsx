"use client";

import { useEffect } from "react";
import { AlertCircle, CheckCircle2, X } from "lucide-react";
import { cn } from "@/lib/utils";

export type ToastTone = "error" | "success";

interface ToastProps {
  message: string;
  onClose: () => void;
  duration?: number;
  tone?: ToastTone;
}

export default function Toast({
  message,
  onClose,
  duration = 5000,
  tone = "error",
}: ToastProps) {
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(onClose, duration);
    return () => clearTimeout(t);
  }, [message, duration, onClose]);

  if (!message) return null;

  const isError = tone === "error";

  return (
    <div
      role="status"
      className={cn(
        "flex items-start gap-3 w-full rounded-2xl shadow-2xl px-4 py-3 animate-fade-in border",
        isError
          ? "bg-dark-700 border-red-500/30"
          : "bg-dark-700 border-green-500/30"
      )}
    >
      {isError ? (
        <AlertCircle size={16} className="text-red-400 mt-0.5 flex-shrink-0" />
      ) : (
        <CheckCircle2
          size={16}
          className="text-green-400 mt-0.5 flex-shrink-0"
        />
      )}
      <p className="text-sm text-white/80 flex-1 leading-snug">{message}</p>
      <button
        type="button"
        onClick={onClose}
        className="text-white/30 hover:text-white transition-colors flex-shrink-0"
        aria-label="Dismiss"
      >
        <X size={14} />
      </button>
    </div>
  );
}
