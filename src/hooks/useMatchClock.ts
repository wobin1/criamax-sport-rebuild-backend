"use client";

import { useEffect, useState } from "react";
import { computeClockLabel } from "@/lib/utils";
import type { Fixture } from "@/types";

/** Live-ticking match clock label derived from period fields. */
export function useMatchClock(
  fixture: Pick<
    Fixture,
    | "period"
    | "period_started_at"
    | "period_base_minute"
    | "stoppage_minutes"
    | "clock_label"
    | "status"
  > | null
): string | null {
  const [now, setNow] = useState(() => Date.now());
  const ticking =
    fixture?.period === "first_half" || fixture?.period === "second_half";

  useEffect(() => {
    if (!ticking) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [ticking, fixture?.period_started_at, fixture?.period_base_minute]);

  if (!fixture) return null;
  if (fixture.status === "completed" && fixture.period === "full_time") return "FT";
  return computeClockLabel(fixture, now);
}
