import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, parseISO } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateStr: string, fmt = "dd MMM yyyy"): string {
  try {
    return format(parseISO(dateStr), fmt);
  } catch {
    return dateStr;
  }
}

export function formatTime(timeStr: string | null): string {
  if (!timeStr) return "TBD";
  return timeStr.slice(0, 5);
}

export function getStatusColor(status: string): string {
  switch (status) {
    case "live":       return "text-green-300 bg-green-500/10 border-green-500/25";
    case "completed":  return "text-white/45 bg-white/5 border-white/10";
    case "postponed":  return "text-amber-300 bg-amber-500/10 border-amber-500/25";
    case "cancelled":  return "text-red-300 bg-red-500/10 border-red-500/25";
    default:           return "text-brand-300 bg-brand-500/10 border-brand-500/25";
  }
}

export function getEventIcon(eventType: string): string {
  switch (eventType) {
    case "goal":
    case "penalty_scored": return "⚽";
    case "own_goal":       return "⚽ (OG)";
    case "yellow_card":    return "🟨";
    case "red_card":       return "🟥";
    case "substitution_in":  return "↑";
    case "substitution_out": return "↓";
    case "penalty_missed": return "✗";
    default:               return "•";
  }
}

/** Format a scorer minute as 23′ or 45+2′ */
export function formatScorerMinute(
  minute: number,
  extra: number | null | undefined
): string {
  if (extra != null && extra > 0) return `${minute}+${extra}′`;
  return `${minute}′`;
}

/**
 * Client-side match clock from period fields (ticks between API snapshots).
 * Mirrors backend app.core.match_clock.clock_label
 */
export function computeClockLabel(
  fixture: {
    period?: string | null;
    period_started_at?: string | null;
    period_base_minute?: number | null;
    stoppage_minutes?: number | null;
    clock_label?: string | null;
  },
  nowMs: number = Date.now()
): string | null {
  const period = fixture.period;
  if (period === "half_time") return "HT";
  if (period === "full_time") return "FT";
  if (period !== "first_half" && period !== "second_half") {
    return fixture.clock_label ?? null;
  }
  if (!fixture.period_started_at) return fixture.clock_label ?? null;

  const started = Date.parse(fixture.period_started_at);
  if (Number.isNaN(started)) return fixture.clock_label ?? null;

  const base = fixture.period_base_minute ?? 0;
  const elapsed = Math.max(0, Math.floor((nowMs - started) / 60000));
  const minute = base + elapsed;
  const regulationEnd = period === "first_half" ? 45 : 90;

  if (minute <= regulationEnd) return `${minute}′`;
  return `${regulationEnd}+${minute - regulationEnd}′`;
}

export function periodChipLabel(period: string | null | undefined): string | null {
  switch (period) {
    case "first_half":
      return "1H";
    case "half_time":
      return "HT";
    case "second_half":
      return "2H";
    case "full_time":
      return "FT";
    default:
      return null;
  }
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .trim();
}
