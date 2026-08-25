"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import MatchClock from "@/components/public/MatchClock";
import { events as eventsApi, fixtures as fixturesApi } from "@/lib/api";
import { fixtureHeading } from "@/lib/seo";
import { cn, getEventIcon, periodChipLabel } from "@/lib/utils";
import type { Fixture, MatchEvent, WsPayload } from "@/types";
import { AlertCircle } from "lucide-react";

const POLL_INTERVAL_MS = 5000;
const POLL_AFTER_DISCONNECT_MS = 3000;

function wsBaseUrl() {
  const http = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
  return `${http.replace(/^https/i, "wss").replace(/^http/i, "ws").replace(/\/$/, "")}/v1`;
}

export default function LiveMatchClient({
  fixtureId,
  initialFixture,
}: {
  fixtureId: string;
  initialFixture: Fixture;
}) {
  const id = fixtureId;
  const [fixture, setFixture] = useState<Fixture | null>(initialFixture);
  const [events, setEvents] = useState<MatchEvent[]>([]);
  const [connected, setConnected] = useState(false);
  const [polling, setPolling] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [scoreFlash, setScoreFlash] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const retryRef = useRef(0);
  const prevScoreRef = useRef<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    let reconnectTimer: ReturnType<typeof setTimeout> | undefined;
    let pingTimer: ReturnType<typeof setInterval> | undefined;
    let pollTimer: ReturnType<typeof setInterval> | undefined;
    let pollDelayTimer: ReturnType<typeof setTimeout> | undefined;

    function markUpdated(serverTime?: string) {
      setLastUpdated(serverTime ? new Date(serverTime) : new Date());
    }

    function applyFixture(next: Fixture) {
      const key = `${next.home_score}-${next.away_score}`;
      if (prevScoreRef.current && prevScoreRef.current !== key) {
        setScoreFlash(true);
        setTimeout(() => setScoreFlash(false), 700);
      }
      prevScoreRef.current = key;
      setFixture(next);
    }

    function mergeEvents(nextEvents: MatchEvent[]) {
      setEvents((prev) => {
        const byId = new Map(prev.map((event) => [event.id, event]));
        for (const event of nextEvents) {
          byId.set(event.id, event);
        }
        return Array.from(byId.values()).sort((a, b) => {
          if (a.minute !== b.minute) return a.minute - b.minute;
          return (a.extra_time_minute ?? 0) - (b.extra_time_minute ?? 0);
        });
      });
    }

    async function pollSnapshot() {
      try {
        const [nextFixture, page] = await Promise.all([
          fixturesApi.get(id),
          eventsApi.listByFixture(id, { limit: 500 }),
        ]);
        if (cancelled) return;
        applyFixture(nextFixture);
        mergeEvents(page.items);
        markUpdated();
        setError(null);
      } catch (pollError: unknown) {
        if (!cancelled && retryRef.current > 2) {
          setError(
            pollError instanceof Error
              ? pollError.message
              : "Live updates unavailable. Retrying…"
          );
        }
      }
    }

    function stopPolling() {
      if (pollTimer) clearInterval(pollTimer);
      if (pollDelayTimer) clearTimeout(pollDelayTimer);
      pollTimer = undefined;
      pollDelayTimer = undefined;
      setPolling(false);
    }

    function startPolling() {
      if (cancelled || pollTimer) return;
      setPolling(true);
      pollDelayTimer = setTimeout(() => {
        if (cancelled) return;
        void pollSnapshot();
        pollTimer = setInterval(() => {
          void pollSnapshot();
        }, POLL_INTERVAL_MS);
      }, POLL_AFTER_DISCONNECT_MS);
    }

    function applyPayload(payload: WsPayload) {
      if (payload.type === "heartbeat") {
        markUpdated(payload.server_time);
        return;
      }
      if (payload.type === "init") {
        applyFixture(payload.fixture);
        setEvents(payload.events ?? []);
        setError(null);
        markUpdated(payload.server_time);
      } else if (payload.type === "event") {
        if (payload.fixture) {
          applyFixture(payload.fixture);
        } else {
          setFixture((prev) =>
            prev
              ? {
                  ...prev,
                  home_score: payload.score.home,
                  away_score: payload.score.away,
                  status: "live",
                }
              : prev
          );
        }
        setEvents((prev) => {
          if (prev.some((e) => e.id === payload.event.id)) return prev;
          return [...prev, payload.event];
        });
        markUpdated(payload.server_time);
      } else if (payload.type === "score_update") {
        if (payload.fixture) {
          applyFixture(payload.fixture);
        } else {
          setFixture((prev) =>
            prev
              ? {
                  ...prev,
                  home_score: payload.score.home,
                  away_score: payload.score.away,
                }
              : prev
          );
        }
        markUpdated(payload.server_time);
      } else if (payload.type === "clock_update") {
        applyFixture(payload.fixture);
        markUpdated(payload.server_time);
      }
    }

    function connect() {
      if (cancelled) return;

      const ws = new WebSocket(`${wsBaseUrl()}/ws/live/${id}`);
      wsRef.current = ws;

      ws.onopen = () => {
        if (cancelled) return;
        setConnected(true);
        setError(null);
        retryRef.current = 0;
        stopPolling();
        pingTimer = setInterval(() => {
          if (ws.readyState === WebSocket.OPEN) {
            ws.send("ping");
          }
        }, 25000);
      };

      ws.onclose = () => {
        setConnected(false);
        if (pingTimer) clearInterval(pingTimer);
        if (cancelled) return;
        startPolling();
        const delay = Math.min(8000, 1000 * 2 ** retryRef.current);
        retryRef.current += 1;
        reconnectTimer = setTimeout(connect, delay);
      };

      ws.onerror = () => {
        if (retryRef.current > 2) {
          setError("Live connection unstable. Falling back to refresh…");
        }
      };

      ws.onmessage = (msg) => {
        try {
          applyPayload(JSON.parse(msg.data) as WsPayload);
        } catch {
          // ignore malformed frames
        }
      };
    }

    // Seed from HTTP so the board is useful even before the socket opens.
    void pollSnapshot();
    connect();

    return () => {
      cancelled = true;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      if (pingTimer) clearInterval(pingTimer);
      stopPolling();
      wsRef.current?.close();
      wsRef.current = null;
    };
  }, [id]);

  if (!fixture && error) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <AlertCircle size={40} className="text-red-400 mx-auto mb-4" />
        <p className="text-white/50">{error}</p>
        <button onClick={() => window.location.reload()} className="btn-secondary mt-6">
          Reconnect
        </button>
      </div>
    );
  }

  if (!fixture) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <div className="w-10 h-10 rounded-full border-2 border-brand-500 border-t-transparent animate-spin mx-auto mb-4" />
        <p className="text-white/30 text-sm">Connecting to live feed…</p>
      </div>
    );
  }

  const periodLabel = periodChipLabel(fixture.period);
  const isMatchLive = fixture.status === "live";
  const stale =
    lastUpdated != null && Date.now() - lastUpdated.getTime() > 15_000 && !connected;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 animate-fade-in">
      <h1 className="sr-only">
        {fixtureHeading(fixture)}
        {isMatchLive ? " — live" : fixture.status === "completed" ? " — full time" : ""}
      </h1>
      <div className="flex items-center justify-between mb-6 gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          {isMatchLive ? (
            <>
              <span className="live-dot" />
              <span className="text-xs font-semibold text-green-400 uppercase tracking-widest">
                Live
              </span>
              {periodLabel && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-white/5 text-white/50 border border-white/10">
                  {periodLabel}
                </span>
              )}
            </>
          ) : fixture.status === "completed" ? (
            <span className="text-xs font-semibold text-white/40 uppercase tracking-widest">
              Full Time
            </span>
          ) : connected ? (
            <span className="text-xs text-white/40">Connected</span>
          ) : (
            <span className="text-xs text-amber-400/80">
              {polling ? "Refreshing…" : "Reconnecting…"}
            </span>
          )}
          {stale && (
            <span className="text-[10px] uppercase tracking-wider text-amber-300/80">
              May be stale
            </span>
          )}
        </div>
        <div className="text-right">
          <span className="block text-xs text-white/30">{fixture.tournament_name}</span>
          {lastUpdated && (
            <span className="block text-[10px] text-white/20 mt-0.5">
              Updated {lastUpdated.toLocaleTimeString("en-GB")}
            </span>
          )}
        </div>
      </div>

      <div className="card mb-6 relative overflow-hidden">
        <div className="flex items-center justify-between gap-6">
          <ClubBlock club={fixture.home_club} />
          <div className="flex flex-col items-center gap-2">
            <div
              aria-live="polite"
              className={cn(
                "flex items-center gap-3 transition-transform duration-300",
                scoreFlash && "scale-110"
              )}
            >
              <span
                className={cn(
                  "text-5xl font-bold tabular-nums transition-colors duration-300",
                  isMatchLive && "text-green-400",
                  scoreFlash && "text-white"
                )}
              >
                {fixture.home_score ?? 0}
              </span>
              <span className="text-white/20 text-2xl">-</span>
              <span
                className={cn(
                  "text-5xl font-bold tabular-nums transition-colors duration-300",
                  isMatchLive && "text-green-400",
                  scoreFlash && "text-white"
                )}
              >
                {fixture.away_score ?? 0}
              </span>
            </div>
            <MatchClock
              fixture={fixture}
              className="text-sm font-semibold text-white/50"
              fallback={isMatchLive ? "LIVE" : fixture.round}
            />
            {fixture.stoppage_minutes != null &&
              (fixture.period === "first_half" || fixture.period === "second_half") && (
                <span className="text-[10px] uppercase tracking-wider text-white/30">
                  +{fixture.stoppage_minutes} announced
                </span>
              )}
          </div>
          <ClubBlock club={fixture.away_club} />
        </div>
      </div>

      {error && (
        <p className="mb-4 text-center text-xs text-amber-300/80">{error}</p>
      )}

      <div className="card">
        <h2 className="text-xs font-semibold uppercase tracking-widest text-white/30 mb-4">
          Match Events
        </h2>
        {events.length === 0 ? (
          <p className="text-center text-white/20 text-sm py-6">No events yet</p>
        ) : (
          <div className="space-y-2">
            {[...events].reverse().map((e) => (
              <div
                key={e.id}
                className="flex items-center gap-3 py-2 border-b border-white/5 last:border-0 animate-fade-in"
              >
                <span className="text-xs text-white/30 font-mono w-10 text-right flex-shrink-0">
                  {e.minute}
                  {e.extra_time_minute ? `+${e.extra_time_minute}` : ""}′
                </span>
                <span className="text-base">{getEventIcon(e.event_type)}</span>
                <div className="flex-1 min-w-0">
                  <span className="text-sm text-white/80 truncate block">
                    {e.player_name ?? "Unknown"}
                  </span>
                  <span className="text-xs text-white/30">{e.club_name}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function ClubBlock({
  club,
}: {
  club: { id: string; name: string; short_name: string | null; logo_url: string | null };
}) {
  return (
    <div className="flex flex-col items-center gap-2 flex-1">
      <div className="w-14 h-14 rounded-2xl bg-dark-600 border border-white/10 flex items-center justify-center overflow-hidden">
        {club.logo_url ? (
          <Image src={club.logo_url} alt={club.name} width={56} height={56} className="object-contain" />
        ) : (
          <span className="text-sm font-bold text-white/40">
            {(club.short_name ?? club.name).slice(0, 3).toUpperCase()}
          </span>
        )}
      </div>
      <span className="text-sm font-semibold text-white text-center leading-tight">
        {club.short_name ?? club.name}
      </span>
    </div>
  );
}
