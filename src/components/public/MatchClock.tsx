"use client";

import { useMatchClock } from "@/hooks/useMatchClock";
import { cn } from "@/lib/utils";
import type { Fixture } from "@/types";

interface Props {
  fixture: Pick<
    Fixture,
    | "period"
    | "period_started_at"
    | "period_base_minute"
    | "stoppage_minutes"
    | "clock_label"
    | "status"
  >;
  className?: string;
  fallback?: string | null;
}

export default function MatchClock({ fixture, className, fallback = null }: Props) {
  const label = useMatchClock(fixture);
  const text = label ?? fallback;
  if (!text) return null;

  const isLiveHalf =
    fixture.period === "first_half" || fixture.period === "second_half";

  return (
    <span
      className={cn(
        "tabular-nums tracking-tight",
        isLiveHalf && "text-green-400",
        className
      )}
    >
      {text}
    </span>
  );
}
