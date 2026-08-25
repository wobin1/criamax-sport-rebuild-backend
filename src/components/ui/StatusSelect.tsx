"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import type { FixtureStatus } from "@/types";

const MENU_WIDTH = 208;
const MENU_MAX_HEIGHT = 220;
const GAP = 6;
const VIEWPORT_MARGIN = 8;

type EditableStatus = Extract<FixtureStatus, "scheduled" | "postponed" | "cancelled">;

const OPTIONS: {
  value: EditableStatus;
  label: string;
  hint: string;
  dot: string;
  trigger: string;
}[] = [
  {
    value: "scheduled",
    label: "Scheduled",
    hint: "Match is on the calendar",
    dot: "bg-brand-400",
    trigger: "text-brand-300 bg-brand-500/10 border-brand-500/25 hover:bg-brand-500/15",
  },
  {
    value: "postponed",
    label: "Postponed",
    hint: "Date or time to be reset",
    dot: "bg-amber-400",
    trigger: "text-amber-300 bg-amber-500/10 border-amber-500/25 hover:bg-amber-500/15",
  },
  {
    value: "cancelled",
    label: "Cancelled",
    hint: "Will not be played",
    dot: "bg-red-400",
    trigger: "text-red-300 bg-red-500/10 border-red-500/25 hover:bg-red-500/15",
  },
];

interface StatusSelectProps {
  value: EditableStatus;
  onChange: (status: EditableStatus) => void;
  disabled?: boolean;
}

interface MenuPosition {
  top: number;
  left: number;
  placement: "top" | "bottom";
}

export default function StatusSelect({ value, onChange, disabled }: StatusSelectProps) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [position, setPosition] = useState<MenuPosition | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const listId = useId();
  const current = OPTIONS.find((o) => o.value === value) ?? OPTIONS[0];

  useEffect(() => setMounted(true), []);

  const reposition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const placeBelow = spaceBelow >= MENU_MAX_HEIGHT + GAP || spaceBelow >= rect.top;

    const left = Math.min(
      Math.max(VIEWPORT_MARGIN, rect.right - MENU_WIDTH),
      window.innerWidth - MENU_WIDTH - VIEWPORT_MARGIN,
    );
    const top = placeBelow ? rect.bottom + GAP : rect.top - GAP;

    setPosition({ top, left, placement: placeBelow ? "bottom" : "top" });
  }, []);

  useLayoutEffect(() => {
    if (open) reposition();
  }, [open, reposition]);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: MouseEvent) => {
      const target = e.target as Node;
      if (triggerRef.current?.contains(target) || menuRef.current?.contains(target)) return;
      setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onReflow = () => reposition();
    window.addEventListener("mousedown", onPointer);
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onReflow);
    window.addEventListener("scroll", onReflow, true);
    return () => {
      window.removeEventListener("mousedown", onPointer);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onReflow);
      window.removeEventListener("scroll", onReflow, true);
    };
  }, [open, reposition]);

  function pick(next: EditableStatus) {
    setOpen(false);
    if (next !== value) onChange(next);
  }

  return (
    <div className="shrink-0">
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1",
          "text-xs font-medium capitalize transition-colors duration-150",
          "focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40",
          "disabled:opacity-40 disabled:cursor-not-allowed",
          current.trigger,
          open && "ring-2 ring-brand-500/30",
        )}
      >
        <span className={cn("h-1.5 w-1.5 rounded-full", current.dot)} aria-hidden />
        {current.label}
        <ChevronDown
          size={12}
          className={cn("opacity-60 transition-transform duration-150", open && "rotate-180")}
          aria-hidden
        />
      </button>

      {mounted && open && position &&
        createPortal(
          <div
            ref={menuRef}
            id={listId}
            role="listbox"
            aria-label="Fixture status"
            style={{
              position: "fixed",
              top: position.top,
              left: position.left,
              width: MENU_WIDTH,
              transform: position.placement === "top" ? "translateY(-100%)" : undefined,
            }}
            className={cn(
              "z-50 overflow-hidden",
              "rounded-xl border border-white/10 bg-dark-800/95 backdrop-blur-md",
              "shadow-[0_12px_40px_-8px_rgba(0,0,0,0.65)]",
              "animate-fade-in",
              position.placement === "top" ? "origin-bottom-right" : "origin-top-right",
            )}
          >
            <div className="px-3 pt-2.5 pb-1.5">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-white/30">
                Set status
              </p>
            </div>
            <ul className="p-1.5 pt-0">
              {OPTIONS.map((option) => {
                const selected = option.value === value;
                return (
                  <li key={option.value} role="option" aria-selected={selected}>
                    <button
                      type="button"
                      onClick={() => pick(option.value)}
                      className={cn(
                        "flex w-full items-start gap-2.5 rounded-lg px-2.5 py-2 text-left",
                        "transition-colors duration-100",
                        selected ? "bg-white/[0.06]" : "hover:bg-white/[0.04]",
                      )}
                    >
                      <span
                        className={cn("mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full", option.dot)}
                        aria-hidden
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block text-xs font-medium text-white">
                          {option.label}
                        </span>
                        <span className="block text-[11px] leading-snug text-white/35">
                          {option.hint}
                        </span>
                      </span>
                      {selected && (
                        <Check size={14} className="mt-0.5 shrink-0 text-brand-400" aria-hidden />
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>,
          document.body,
        )}
    </div>
  );
}
