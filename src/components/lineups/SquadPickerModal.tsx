"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import type { Player } from "@/types";

interface Props {
  open: boolean;
  onClose: () => void;
  slotKey: string | null;
  squad: Player[];
  assignedIds: Set<string>;
  onAssign: (playerId: string) => void;
}

export default function SquadPickerModal({
  open,
  onClose,
  slotKey,
  squad,
  assignedIds,
  onAssign,
}: Props) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="squad-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm lg:hidden"
            onClick={onClose}
          />
          <motion.div
            key="squad-sheet"
            role="dialog"
            aria-modal="true"
            aria-labelledby="squad-picker-title"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 34 }}
            className="fixed inset-x-0 bottom-0 z-[70] flex max-h-[78vh] flex-col rounded-t-2xl border border-white/10 bg-dark-800 shadow-2xl lg:hidden"
          >
            <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3">
              <div className="min-w-0">
                <p
                  id="squad-picker-title"
                  className="text-xs font-semibold uppercase tracking-widest text-white/35"
                >
                  Select player
                </p>
                <p className="mt-0.5 truncate text-sm font-medium text-white">
                  {slotKey ? `Slot ${slotKey}` : "Squad"}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl p-2 text-white/35 transition-colors hover:bg-white/5 hover:text-white"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain pb-safe">
              {squad.length === 0 ? (
                <p className="p-6 text-sm text-white/35">No players in this club squad.</p>
              ) : (
                squad.map((p) => {
                  const used = assignedIds.has(p.id);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => onAssign(p.id)}
                      className={`flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors border-b border-white/5 last:border-0 ${
                        used ? "opacity-40" : "active:bg-white/[0.05] hover:bg-white/[0.03]"
                      }`}
                    >
                      <span className="w-7 text-right text-xs font-bold tabular-nums text-brand-400">
                        {p.jersey_number != null ? `#${p.jersey_number}` : "—"}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-white">{p.full_name}</p>
                        <p className="text-xs capitalize text-white/30">{p.position ?? "—"}</p>
                      </div>
                      {used && (
                        <span className="text-[10px] font-bold uppercase text-white/25">In XI</span>
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
