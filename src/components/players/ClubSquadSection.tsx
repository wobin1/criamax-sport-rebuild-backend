"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { X, ExternalLink, Loader2, Target, User } from "lucide-react";
import { players as playersApi } from "@/lib/api";
import type { Player, PlayerProfile } from "@/types";

const POS_LABEL: Record<string, string> = {
  goalkeeper: "GK",
  defender: "DEF",
  midfielder: "MID",
  forward: "FWD",
};

const POS_COLOR: Record<string, { text: string; bg: string; border: string }> = {
  goalkeeper: { text: "text-emerald-400", bg: "bg-emerald-400/10", border: "border-emerald-400/20" },
  defender:   { text: "text-blue-400",    bg: "bg-blue-400/10",    border: "border-blue-400/20"   },
  midfielder: { text: "text-amber-400",   bg: "bg-amber-400/10",   border: "border-amber-400/20"  },
  forward:    { text: "text-rose-400",    bg: "bg-rose-400/10",    border: "border-rose-400/20"   },
};

interface Props {
  squad: Player[];
  /** Profile base path; defaults to public `/players` */
  playerBasePath?: string;
}

export default function ClubSquadSection({ squad, playerBasePath = "/players" }: Props) {
  const [selected, setSelected] = useState<Player | null>(null);
  const [profile, setProfile] = useState<PlayerProfile | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!selected) { setProfile(null); return; }
    setLoading(true);
    playersApi
      .getProfile(selected.id)
      .then(setProfile)
      .catch(() => setProfile(null))
      .finally(() => setLoading(false));
  }, [selected]);

  // Close modal on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") setSelected(null); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const byPosition: Record<string, Player[]> = {
    goalkeeper: [], defender: [], midfielder: [], forward: [], other: [],
  };
  squad.forEach((p) => {
    const pos = p.position ?? "other";
    (byPosition[pos] ?? byPosition.other).push(p);
  });

  return (
    <>
      {squad.length === 0 ? (
        <div className="card text-center py-12 text-white/30">No players registered.</div>
      ) : (
        <div className="space-y-6">
          {Object.entries(byPosition)
            .filter(([, players]) => players.length > 0)
            .map(([pos, players]) => (
              <div key={pos}>
                <h3 className="text-xs font-semibold uppercase tracking-widest text-white/30 mb-3">
                  {pos.charAt(0).toUpperCase() + pos.slice(1)}s
                </h3>
                <div className="card overflow-hidden p-0">
                  {players.map((p, i) => {
                    const c = POS_COLOR[p.position ?? ""] ?? { text: "text-white/40", bg: "", border: "" };
                    return (
                      <button
                        key={p.id}
                        onClick={() => setSelected(p)}
                        className={`w-full flex items-center gap-4 px-5 py-3.5 text-left hover:bg-white/[0.03] transition-colors ${
                          i < players.length - 1 ? "border-b border-white/5" : ""
                        }`}
                      >
                        {p.jersey_number != null && (
                          <span className="text-sm font-bold text-brand-400 w-7 text-right tabular-nums flex-shrink-0">
                            #{p.jersey_number}
                          </span>
                        )}
                        {p.photo_url ? (
                          <img src={p.photo_url} alt="" className="w-8 h-8 rounded-full object-cover flex-shrink-0 bg-dark-600" />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-dark-600 flex items-center justify-center flex-shrink-0">
                            <User size={14} className="text-white/20" />
                          </div>
                        )}
                        <span className="text-sm font-medium text-white flex-1">{p.full_name}</span>
                        {p.position && (
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${c.bg} ${c.text} ${c.border} tracking-widest`}>
                            {POS_LABEL[p.position] ?? p.position}
                          </span>
                        )}
                        <span className="text-xs text-white/25">{p.nationality}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
        </div>
      )}

      {/* ── Player modal ── */}
      <AnimatePresence>
        {selected && (
          <>
            {/* Backdrop */}
            <motion.div
              key="backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
              onClick={() => setSelected(null)}
            />

            {/* Drawer */}
            <motion.div
              key="drawer"
              initial={{ opacity: 0, y: 40, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 30, scale: 0.97 }}
              transition={{ type: "spring", stiffness: 340, damping: 32 }}
              className="fixed bottom-0 left-0 right-0 sm:bottom-auto sm:top-1/2 sm:left-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:w-full sm:max-w-sm z-50"
            >
              <div className="bg-dark-800 border border-white/10 rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl">
                {/* Header */}
                <div className="flex items-center justify-between px-5 pt-5 pb-4 border-b border-white/[0.06]">
                  <div className="flex items-center gap-3">
                    {selected.photo_url ? (
                      <img src={selected.photo_url} alt="" className="w-11 h-11 rounded-xl object-cover bg-dark-700 flex-shrink-0" />
                    ) : (
                      <div className="w-11 h-11 rounded-xl bg-dark-700 flex items-center justify-center flex-shrink-0">
                        <User size={18} className="text-white/20" />
                      </div>
                    )}
                    <div>
                      <p className="text-sm font-bold text-white leading-tight">{selected.full_name}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        {selected.position && (
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${POS_COLOR[selected.position]?.bg ?? ""} ${POS_COLOR[selected.position]?.text ?? "text-white/40"} ${POS_COLOR[selected.position]?.border ?? ""} tracking-widest`}>
                            {POS_LABEL[selected.position] ?? selected.position}
                          </span>
                        )}
                        {selected.jersey_number != null && (
                          <span className="text-xs text-white/40">#{selected.jersey_number}</span>
                        )}
                      </div>
                    </div>
                  </div>
                  <button onClick={() => setSelected(null)} className="p-2 text-white/30 hover:text-white transition-colors rounded-xl hover:bg-white/5">
                    <X size={16} />
                  </button>
                </div>

                {/* Stats */}
                <div className="px-5 py-5">
                  {loading && (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 size={20} className="animate-spin text-white/30" />
                    </div>
                  )}

                  {!loading && profile && (
                    <div className="grid grid-cols-4 gap-2">
                      {[
                        { label: "Goals", value: profile.career_totals.goals, text: "text-amber-400" },
                        { label: "Assists", value: profile.career_totals.assists, text: "text-sky-400" },
                        { label: "Yellow", value: profile.career_totals.yellow_cards, text: "text-yellow-400" },
                        { label: "Red", value: profile.career_totals.red_cards, text: "text-red-400" },
                      ].map((s, i) => (
                        <motion.div
                          key={s.label}
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: i * 0.05, type: "spring", stiffness: 300, damping: 25 }}
                          className="rounded-xl bg-dark-700/60 border border-white/[0.06] p-3 text-center"
                        >
                          <p className={`text-2xl font-black tabular-nums ${s.text}`}>{s.value}</p>
                          <p className="text-[9px] font-bold uppercase tracking-widest text-white/30 mt-1">{s.label}</p>
                        </motion.div>
                      ))}
                    </div>
                  )}

                  {!loading && !profile && (
                    <div className="grid grid-cols-4 gap-2">
                      {["Goals", "Assists", "Yellow", "Red"].map((l) => (
                        <div key={l} className="rounded-xl bg-dark-700/40 border border-white/[0.04] p-3 text-center">
                          <p className="text-2xl font-black text-white/20">—</p>
                          <p className="text-[9px] font-bold uppercase tracking-widest text-white/20 mt-1">{l}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Footer */}
                <div className="px-5 pb-5">
                  <Link
                    href={`${playerBasePath}/${selected.id}`}
                    onClick={() => setSelected(null)}
                    className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-brand-600/15 hover:bg-brand-600/25 border border-brand-500/20 text-sm font-semibold text-brand-400 transition-all"
                  >
                    View Full Profile <ExternalLink size={13} />
                  </Link>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
