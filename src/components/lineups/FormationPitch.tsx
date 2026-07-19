"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { getFormationSlots } from "@/lib/formations";

export interface PitchPlayer {
  slot_key: string;
  full_name?: string;
  jersey_number?: number | null;
  photo_url?: string | null;
  offset_x?: number;
  offset_y?: number;
}

interface Props {
  formation: string;
  players?: PitchPlayer[];
  selectedSlot?: string | null;
  onSlotClick?: (slotKey: string) => void;
  interactive?: boolean;
  animate?: boolean;
  className?: string;
  compact?: boolean;
}

function shortName(name?: string) {
  if (!name) return "";
  const parts = name.trim().split(/\s+/);
  return parts.length <= 1 ? parts[0] : parts[parts.length - 1];
}

export default function FormationPitch({
  formation,
  players = [],
  selectedSlot,
  onSlotClick,
  interactive = false,
  animate = true,
  className,
  compact = false,
}: Props) {
  const slots = getFormationSlots(formation);
  const bySlot = Object.fromEntries(players.map((p) => [p.slot_key, p]));

  return (
    <div
      className={cn(
        "relative w-full overflow-hidden rounded-2xl border border-white/10",
        "bg-gradient-to-b from-emerald-900/80 via-emerald-800/70 to-emerald-950/90",
        "shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_20px_50px_rgba(0,0,0,0.45)]",
        className
      )}
      style={{ aspectRatio: "68 / 105" }}
    >
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-black/25" />

      <svg
        viewBox="0 0 68 105"
        className="absolute inset-0 h-full w-full opacity-40"
        preserveAspectRatio="none"
      >
        <rect x="2" y="2" width="64" height="101" fill="none" stroke="white" strokeWidth="0.6" />
        <line x1="2" y1="52.5" x2="66" y2="52.5" stroke="white" strokeWidth="0.5" />
        <circle cx="34" cy="52.5" r="9.15" fill="none" stroke="white" strokeWidth="0.5" />
        <circle cx="34" cy="52.5" r="0.6" fill="white" />
        <rect x="13.84" y="2" width="40.32" height="16.5" fill="none" stroke="white" strokeWidth="0.5" />
        <rect x="24.84" y="2" width="18.32" height="5.5" fill="none" stroke="white" strokeWidth="0.5" />
        <rect x="13.84" y="86.5" width="40.32" height="16.5" fill="none" stroke="white" strokeWidth="0.5" />
        <rect x="24.84" y="97" width="18.32" height="5.5" fill="none" stroke="white" strokeWidth="0.5" />
        <path d="M 24.84 18.5 A 9.15 9.15 0 0 0 43.16 18.5" fill="none" stroke="white" strokeWidth="0.5" />
        <path d="M 24.84 86.5 A 9.15 9.15 0 0 1 43.16 86.5" fill="none" stroke="white" strokeWidth="0.5" />
      </svg>

      <div
        className="absolute inset-0"
        style={{ transform: "perspective(900px) rotateX(8deg)", transformOrigin: "center 70%" }}
      >
        {slots.map((slot, i) => {
          const player = bySlot[slot.key];
          const x = Math.min(96, Math.max(4, slot.x + (player?.offset_x ?? 0)));
          // Slot y=0 is own goal → bottom of pitch visually
          const y = Math.min(96, Math.max(4, 100 - (slot.y + (player?.offset_y ?? 0))));
          const filled = !!player?.full_name;
          const selected = selectedSlot === slot.key;

          const node = (
            <div className="flex -translate-x-1/2 -translate-y-1/2 flex-col items-center">
              <div
                className={cn(
                  "flex items-center justify-center rounded-full border-2 font-black tabular-nums shadow-lg transition-all",
                  compact ? "h-8 w-8 text-[10px]" : "h-10 w-10 text-xs sm:h-11 sm:w-11 sm:text-sm",
                  filled
                    ? "border-white/40 bg-dark-900/85 text-white backdrop-blur-md"
                    : "border-dashed border-white/25 bg-white/5 text-white/35",
                  selected && "scale-110 border-brand-400 bg-brand-600/40 text-white ring-2 ring-brand-400/40",
                  interactive && "hover:scale-110 hover:border-brand-400/60"
                )}
              >
                {player?.jersey_number != null ? player.jersey_number : slot.label}
              </div>
              {!compact && (
                <span
                  className={cn(
                    "mt-1 max-w-[72px] truncate text-center text-[10px] font-semibold leading-tight drop-shadow",
                    filled ? "text-white" : "text-white/30"
                  )}
                >
                  {filled ? shortName(player.full_name) : slot.label}
                </span>
              )}
            </div>
          );

          const style = { left: `${x}%`, top: `${y}%` } as const;
          const cls = cn("absolute z-10", !interactive && "pointer-events-none cursor-default");

          if (animate) {
            return (
              <motion.button
                key={slot.key}
                type="button"
                disabled={!interactive}
                onClick={() => onSlotClick?.(slot.key)}
                initial={{ opacity: 0, scale: 0.4, y: 16 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ delay: 0.04 * i, type: "spring", stiffness: 320, damping: 22 }}
                className={cls}
                style={style}
              >
                {node}
              </motion.button>
            );
          }

          return (
            <button
              key={slot.key}
              type="button"
              disabled={!interactive}
              onClick={() => onSlotClick?.(slot.key)}
              className={cls}
              style={style}
            >
              {node}
            </button>
          );
        })}
      </div>
    </div>
  );
}
