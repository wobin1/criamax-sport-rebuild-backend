"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import type { Lineup } from "@/types";
import FormationPitch from "./FormationPitch";

interface Props {
  open: boolean;
  onClose: () => void;
  lineup: Lineup | null;
  title?: string;
}

export default function FormationPreviewDrawer({ open, onClose, lineup, title }: Props) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && lineup && (
        <>
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/55 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.aside
            key="drawer"
            initial={{ x: "100%", opacity: 0.6 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: "100%", opacity: 0.6 }}
            transition={{ type: "spring", stiffness: 280, damping: 32 }}
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-white/10 bg-dark-900/70 shadow-2xl backdrop-blur-2xl"
          >
            <div className="flex items-start justify-between gap-3 border-b border-white/10 px-5 py-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/35">
                  {title ?? "Formation preview"}
                </p>
                <h2 className="mt-1 text-lg font-bold text-white">{lineup.club_name}</h2>
                <p className="text-sm text-brand-400">{lineup.formation}</p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl p-2 text-white/35 transition-colors hover:bg-white/5 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-5">
              <FormationPitch
                formation={lineup.formation}
                players={lineup.players}
                animate
                className="mx-auto max-w-sm"
              />

              <ul className="mt-6 space-y-1.5">
                {lineup.players.map((p) => (
                  <li
                    key={p.slot_key}
                    className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.03] px-3 py-2"
                  >
                    <span className="w-10 text-[10px] font-bold uppercase tracking-wider text-brand-400">
                      {p.slot_label}
                    </span>
                    <span className="w-7 text-right text-xs font-bold tabular-nums text-white/40">
                      {p.jersey_number != null ? `#${p.jersey_number}` : "—"}
                    </span>
                    <span className="flex-1 truncate text-sm text-white">{p.full_name}</span>
                  </li>
                ))}
              </ul>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
