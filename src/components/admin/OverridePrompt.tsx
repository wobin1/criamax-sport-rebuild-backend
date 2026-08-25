"use client";

import { useEffect, useRef, useState } from "react";
import { ShieldAlert, X } from "lucide-react";

export default function OverridePrompt({
  message,
  onConfirm,
  onCancel,
}: {
  message: string;
  onConfirm: (reason: string) => void;
  onCancel: () => void;
}) {
  const [reason, setReason] = useState("");
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="override-title"
    >
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onCancel} />
      <div className="relative w-full max-w-md rounded-2xl border border-amber-500/20 bg-dark-800 p-6 shadow-2xl">
        <button
          onClick={onCancel}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-white/30 hover:bg-white/5 hover:text-white"
          aria-label="Close"
        >
          <X size={16} />
        </button>
        <div className="flex items-start gap-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-amber-500/20 bg-amber-500/10">
            <ShieldAlert size={18} className="text-amber-400" />
          </div>
          <div>
            <h2 id="override-title" className="font-semibold text-white">
              Administrator override
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-white/50">{message}</p>
          </div>
        </div>
        <label className="label mt-5">Reason *</label>
        <textarea
          ref={inputRef}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          className="input min-h-24 resize-y"
          maxLength={500}
          placeholder="Explain the official correction or match-day exception"
        />
        <p className="mt-2 text-xs text-white/30">
          Your identity, reason, ruleset and action will be written to the audit log.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button onClick={onCancel} className="btn-secondary">
            Cancel
          </button>
          <button
            onClick={() => onConfirm(reason.trim())}
            disabled={!reason.trim()}
            className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Override rule
          </button>
        </div>
      </div>
    </div>
  );
}
