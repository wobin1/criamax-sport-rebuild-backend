"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import {
  ApiError,
  fixtures as fixturesApi,
  events as eventsApi,
  clubs,
  DROPDOWN_PAGE_SIZE,
  type PolicyDecisionDetail,
} from "@/lib/api";
import MatchClock from "@/components/public/MatchClock";
import ConfirmModal from "@/components/ui/ConfirmModal";
import OverridePrompt from "@/components/admin/OverridePrompt";
import { useMatchClock } from "@/hooks/useMatchClock";
import type { AuditEntry, ClockAction, Fixture, MatchEvent, Player, EventType } from "@/types";
import { cn, periodChipLabel } from "@/lib/utils";
import { CheckCircle, Trash2 } from "lucide-react";

const QUICK_EVENTS: { type: EventType; label: string; emoji: string }[] = [
  { type: "goal",           label: "Goal",       emoji: "⚽" },
  { type: "own_goal",       label: "Own Goal",   emoji: "🔴" },
  { type: "yellow_card",    label: "Yellow",     emoji: "🟨" },
  { type: "red_card",       label: "Red",        emoji: "🟥" },
  { type: "substitution_in",  label: "Sub In",     emoji: "↗️" },
  { type: "substitution_out", label: "Sub Out",    emoji: "↙️" },
  { type: "penalty_scored", label: "Penalty",    emoji: "⚽✓" },
  { type: "penalty_missed", label: "Missed Pen", emoji: "✗" },
];

interface PendingPolicy {
  detail: PolicyDecisionDetail;
  acknowledge: () => void;
  override: (reason: string) => void;
}

export default function LiveEntryPage() {
  const { id: fixtureId } = useParams<{ id: string }>();
  const [fixture, setFixture] = useState<Fixture | null>(null);
  const [events, setEvents] = useState<MatchEvent[]>([]);
  const [auditEntries, setAuditEntries] = useState<AuditEntry[]>([]);
  const [homePlayers, setHomePlayers] = useState<Player[]>([]);
  const [awayPlayers, setAwayPlayers] = useState<Player[]>([]);
  const [selectedClub, setSelectedClub] = useState<string>("");
  const [selectedPlayer, setSelectedPlayer] = useState<string>("");
  const [selectedType, setSelectedType] = useState<EventType>("goal");
  const [minute, setMinute] = useState<number>(1);
  const [stoppageInput, setStoppageInput] = useState<number>(3);
  const [nudgeMinute, setNudgeMinute] = useState<number>(1);
  const [submitting, setSubmitting] = useState(false);
  const [clockBusy, setClockBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [loadError, setLoadError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<MatchEvent | null>(null);
  const [confirmClockAction, setConfirmClockAction] = useState<ClockAction | null>(null);
  const [pendingPolicy, setPendingPolicy] = useState<PendingPolicy | null>(null);
  const [pendingEvent, setPendingEvent] = useState<{
    key: string;
    fingerprint: string;
  } | null>(null);
  const clockLabel = useMatchClock(fixture);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoadError("");
      try {
        const [nextFixture, eventPage, auditPage] = await Promise.all([
          fixturesApi.get(fixtureId),
          eventsApi.listByFixture(fixtureId, { limit: DROPDOWN_PAGE_SIZE }),
          fixturesApi.getAudit(fixtureId, { limit: 20 }),
        ]);
        const [homePage, awayPage] = await Promise.all([
          clubs.squad(nextFixture.home_club.id, { limit: DROPDOWN_PAGE_SIZE }),
          clubs.squad(nextFixture.away_club.id, { limit: DROPDOWN_PAGE_SIZE }),
        ]);
        if (cancelled) return;
        setFixture(nextFixture);
        setEvents(eventPage.items);
        setAuditEntries(auditPage.items);
        setHomePlayers(homePage.items);
        setAwayPlayers(awayPage.items);
      } catch (error: unknown) {
        if (!cancelled) {
          setLoadError(error instanceof Error ? error.message : "Failed to load match");
        }
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [fixtureId]);

  // Keep event minute in sync with the running clock unless admin typed over it recently.
  useEffect(() => {
    if (!fixture) return;
    if (fixture.period !== "first_half" && fixture.period !== "second_half") return;
    if (fixture.clock_minute != null) {
      setMinute(Math.max(1, fixture.clock_minute));
      setNudgeMinute(Math.max(0, fixture.clock_minute));
    }
  }, [fixture?.period, fixture?.period_started_at, fixture?.period_base_minute, fixture?.clock_minute]);

  // Soft-refresh minute from ticking label when clock advances
  useEffect(() => {
    if (!clockLabel || clockLabel === "HT" || clockLabel === "FT") return;
    const match = clockLabel.match(/^(\d+)(?:\+(\d+))?′$/);
    if (!match) return;
    const base = Number(match[1]);
    const extra = match[2] ? Number(match[2]) : 0;
    setMinute(base + extra);
  }, [clockLabel]);

  const currentPlayers =
    selectedClub === fixture?.home_club.id ? homePlayers : awayPlayers;

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  }

  function handlePolicy(
    error: unknown,
    acknowledge: (code: string) => void,
    override: (reason: string) => void
  ): boolean {
    if (!(error instanceof ApiError)) return false;
    const detail = error.detail as Partial<PolicyDecisionDetail> | null;
    if (!detail || detail.type !== "policy_decision" || !detail.message || !detail.code) {
      return false;
    }
    const decision = detail as PolicyDecisionDetail;
    if (decision.level === "warn" || decision.can_override) {
      setPendingPolicy({
        detail: decision,
        acknowledge: () => {
          setPendingPolicy(null);
          acknowledge(decision.code);
        },
        override: (reason) => {
          setPendingPolicy(null);
          override(reason);
        },
      });
      return true;
    }
    return false;
  }

  async function runClock(
    action: ClockAction,
    extra?: { minute?: number; stoppage_minutes?: number },
    policy?: {
      acknowledged_warnings?: string[];
      override?: boolean;
      override_reason?: string;
    }
  ) {
    setClockBusy(true);
    try {
      const updated = await fixturesApi.updateClock(fixtureId, {
        action,
        ...extra,
        ...policy,
      });
      setFixture(updated);
      const auditPage = await fixturesApi.getAudit(fixtureId, { limit: 20 });
      setAuditEntries(auditPage.items);
      setPendingPolicy(null);
      showToast(
        action === "start_1h" ? "1st half started"
          : action === "ht" ? "Half-time"
          : action === "start_2h" ? "2nd half started"
          : action === "ft" ? "Full-time"
          : action === "nudge" ? "Clock updated"
          : "Stoppage set"
      );
    } catch (err: unknown) {
      const handled = handlePolicy(
        err,
        (code) =>
          runClock(action, extra, {
            acknowledged_warnings: [
              ...(policy?.acknowledged_warnings ?? []),
              code,
            ],
          }),
        (reason) => runClock(action, extra, { override: true, override_reason: reason })
      );
      if (!handled) {
        showToast(err instanceof Error ? err.message : "Clock update failed");
      }
    } finally {
      setClockBusy(false);
    }
  }

  async function handleSubmit() {
    if (!selectedClub || !selectedType) return;
    const fingerprint = JSON.stringify({
      fixtureId,
      selectedClub,
      selectedPlayer,
      selectedType,
      minute,
    });
    const clientEventId =
      pendingEvent?.fingerprint === fingerprint
        ? pendingEvent.key
        : crypto.randomUUID();
    setPendingEvent({ key: clientEventId, fingerprint });
    await submitEvent(clientEventId);
  }

  async function submitEvent(
    clientEventId: string,
    policy?: {
      acknowledged_warnings?: string[];
      override?: boolean;
      override_reason?: string;
    }
  ) {
    setSubmitting(true);
    try {
      const event = await eventsApi.create({
        fixture_id: fixtureId,
        club_id: selectedClub,
        player_id: selectedPlayer || undefined,
        event_type: selectedType,
        minute,
        client_event_id: clientEventId,
        ...policy,
      });
      const [refreshedEvents, auditPage] = await Promise.all([
        eventsApi.listByFixture(fixtureId, { limit: DROPDOWN_PAGE_SIZE }),
        fixturesApi.getAudit(fixtureId, { limit: 20 }),
      ]);
      setEvents(refreshedEvents.items);
      setAuditEntries(auditPage.items);
      const updated = await fixturesApi.get(fixtureId);
      setFixture(updated);
      setPendingEvent(null);
      setPendingPolicy(null);
      showToast("Event recorded!");
      setSelectedPlayer("");
    } catch (err: unknown) {
      const handled = handlePolicy(
        err,
        (code) =>
          submitEvent(clientEventId, {
            acknowledged_warnings: [
              ...(policy?.acknowledged_warnings ?? []),
              code,
            ],
          }),
        (reason) =>
          submitEvent(clientEventId, {
            override: true,
            override_reason: reason,
          })
      );
      if (!handled) {
        showToast(err instanceof Error ? err.message : "Failed to record event");
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteEvent(policy?: {
    acknowledged_warning?: string;
    override?: boolean;
    override_reason?: string;
  }) {
    if (!deleteTarget) return;
    setSubmitting(true);
    try {
      await eventsApi.delete(deleteTarget.id, policy);
      const [eventPage, updated, auditPage] = await Promise.all([
        eventsApi.listByFixture(fixtureId, { limit: DROPDOWN_PAGE_SIZE }),
        fixturesApi.get(fixtureId),
        fixturesApi.getAudit(fixtureId, { limit: 20 }),
      ]);
      setEvents(eventPage.items);
      setFixture(updated);
      setAuditEntries(auditPage.items);
      setDeleteTarget(null);
      showToast("Event deleted");
    } catch (error: unknown) {
      const handled = handlePolicy(
        error,
        (code) => handleDeleteEvent({ acknowledged_warning: code }),
        (reason) =>
          handleDeleteEvent({ override: true, override_reason: reason })
      );
      if (!handled) {
        showToast(error instanceof Error ? error.message : "Could not delete event");
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (!fixture) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-dark-900">
        {loadError ? (
          <div className="max-w-sm text-center">
            <p className="text-sm text-red-400">{loadError}</p>
            <button onClick={() => window.location.reload()} className="btn-secondary mt-4">
              Try again
            </button>
          </div>
        ) : (
          <div className="w-8 h-8 rounded-full border-2 border-brand-500 border-t-transparent animate-spin" />
        )}
      </div>
    );
  }

  const period = fixture.period;
  const chip = periodChipLabel(period);
  const inHalf = period === "first_half" || period === "second_half";

  return (
    <div className="max-w-lg mx-auto pb-32 md:pb-0">
      {deleteTarget && (
        <ConfirmModal
          title="Delete match event"
          message={`Delete this ${deleteTarget.event_type.replace("_", " ")} at ${deleteTarget.minute}′? The score will be recalculated and the deletion audited.`}
          confirmLabel="Delete event"
          onConfirm={handleDeleteEvent}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
      {confirmClockAction === "ft" && (
        <ConfirmModal
          title="End this match?"
          message="Full-time locks the normal event flow. Later corrections may require confirmation or an audited administrator override."
          confirmLabel="Set full-time"
          onConfirm={() => {
            setConfirmClockAction(null);
            runClock("ft");
          }}
          onCancel={() => setConfirmClockAction(null)}
        />
      )}
      {pendingPolicy?.detail.level === "warn" && (
        <ConfirmModal
          title="Confirm unusual action"
          message={pendingPolicy.detail.message}
          confirmLabel="Continue"
          onConfirm={pendingPolicy.acknowledge}
          onCancel={() => setPendingPolicy(null)}
        />
      )}
      {pendingPolicy?.detail.level === "block" &&
        pendingPolicy.detail.can_override && (
          <OverridePrompt
            message={pendingPolicy.detail.message}
            onConfirm={pendingPolicy.override}
            onCancel={() => setPendingPolicy(null)}
          />
        )}
      {toast && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-5 py-3 rounded-2xl bg-dark-700 border border-white/10 shadow-2xl text-sm font-medium text-white animate-fade-in">
          <CheckCircle size={16} className="text-green-400" />
          {toast}
        </div>
      )}

      <div className="card mb-4">
        <div className="flex items-center justify-between gap-4">
          <ClubInfo club={fixture.home_club} score={fixture.home_score} />
          <div className="text-center space-y-1">
            <p className="text-xs text-white/30">{fixture.round}</p>
            <div className="flex items-center justify-center gap-1.5">
              {fixture.status === "live" && <span className="live-dot" />}
              <MatchClock
                fixture={fixture}
                className="text-sm font-bold"
                fallback={fixture.status === "completed" ? "FT" : "—"}
              />
              {chip && (
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-white/5 text-white/40">
                  {chip}
                </span>
              )}
            </div>
          </div>
          <ClubInfo club={fixture.away_club} score={fixture.away_score} reverse />
        </div>
      </div>

      <div className="card mb-4 space-y-3">
        <h3 className="text-sm font-semibold text-white">Match Clock</h3>
        <div className="grid grid-cols-2 gap-2">
          <PeriodButton
            label="Start 1H"
            disabled={clockBusy || period != null || fixture.status === "completed"}
            onClick={() => runClock("start_1h")}
            accent
          />
          <PeriodButton
            label="Half-time"
            disabled={clockBusy || period !== "first_half"}
            onClick={() => runClock("ht")}
          />
          <PeriodButton
            label="Start 2H"
            disabled={clockBusy || period !== "half_time"}
            onClick={() => runClock("start_2h")}
            accent
          />
          <PeriodButton
            label="Full-time"
            disabled={clockBusy || period === "full_time" || fixture.status === "completed"}
            onClick={() => setConfirmClockAction("ft")}
          />
        </div>

        {inHalf && (
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div>
              <label className="label">Nudge minute</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  min={0}
                  max={130}
                  value={nudgeMinute}
                  onChange={(e) => setNudgeMinute(Number(e.target.value))}
                  className="input"
                />
                <button
                  type="button"
                  disabled={clockBusy}
                  onClick={() => runClock("nudge", { minute: nudgeMinute })}
                  className="btn-secondary px-3 shrink-0"
                >
                  Set
                </button>
              </div>
            </div>
            <div>
              <label className="label">Stoppage (+)</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  min={0}
                  max={30}
                  value={stoppageInput}
                  onChange={(e) => setStoppageInput(Number(e.target.value))}
                  className="input"
                />
                <button
                  type="button"
                  disabled={clockBusy}
                  onClick={() => runClock("set_stoppage", { stoppage_minutes: stoppageInput })}
                  className="btn-secondary px-3 shrink-0"
                >
                  Set
                </button>
              </div>
            </div>
          </div>
        )}
        <p className="text-[11px] text-white/30">
          FT also auto-sets when fixture status is changed to completed in Fixtures admin.
        </p>
      </div>

      <div className="card mb-4 space-y-4">
        <h3 className="text-sm font-semibold text-white">Log Event</h3>

        <div>
          <label className="label">Club</label>
          <div className="grid grid-cols-2 gap-2">
            {[fixture.home_club, fixture.away_club].map((club) => (
              <button
                key={club.id}
                onClick={() => { setSelectedClub(club.id); setSelectedPlayer(""); }}
                className={cn(
                  "py-3 px-3 rounded-xl border text-sm font-medium transition-all",
                  selectedClub === club.id
                    ? "border-brand-500 bg-brand-600/20 text-white"
                    : "border-white/10 text-white/50 hover:border-white/20"
                )}
              >
                {club.short_name ?? club.name}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="label">Event Type</label>
          <div className="grid grid-cols-3 gap-2">
            {QUICK_EVENTS.map(({ type, label, emoji }) => (
              <button
                key={type}
                onClick={() => setSelectedType(type)}
                className={cn(
                  "py-3 rounded-xl border text-xs font-medium transition-all flex flex-col items-center gap-1",
                  selectedType === type
                    ? "border-brand-500 bg-brand-600/20 text-white"
                    : "border-white/10 text-white/40 hover:border-white/20"
                )}
              >
                <span className="text-base">{emoji}</span>
                {label}
              </button>
            ))}
          </div>
        </div>

        {selectedClub && (
          <div>
            <label className="label">
              Player
              {fixture.ruleset_snapshot?.require_player_on_events ? " *" : " (optional)"}
            </label>
            <select
              value={selectedPlayer}
              onChange={(e) => setSelectedPlayer(e.target.value)}
              className="select"
            >
              <option value="">Unknown / Not Selected</option>
              {currentPlayers.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.jersey_number ? `#${p.jersey_number} ` : ""}{p.full_name}
                </option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label className="label">Minute</label>
          <input
            type="number"
            min={1}
            max={120}
            value={minute}
            onChange={(e) => setMinute(Number(e.target.value))}
            className="input"
          />
        </div>

        <button
          onClick={handleSubmit}
          disabled={!selectedClub || submitting}
          className="btn-primary w-full justify-center py-4 text-base"
        >
          {submitting ? (
            <span className="w-5 h-5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
          ) : (
            "Record Event"
          )}
        </button>
      </div>

      <div className="card">
        <h3 className="text-sm font-semibold text-white mb-3">Events ({events.length})</h3>
        {events.length === 0 ? (
          <p className="text-xs text-white/30 text-center py-4">No events yet</p>
        ) : (
          <div className="space-y-1.5">
            {[...events].reverse().map((e) => (
              <div key={e.id} className="flex items-center gap-2 py-2 border-b border-white/5 last:border-0">
                <span className="text-xs text-white/30 font-mono w-8 text-right">{e.minute}′</span>
                <span className="text-sm">{e.event_type === "goal" ? "⚽" : e.event_type === "yellow_card" ? "🟨" : e.event_type === "red_card" ? "🟥" : "•"}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-white/70 truncate">{e.player_name ?? "—"}</p>
                  <p className="text-[10px] text-white/30">
                    {e.club_name}{e.source_event_id ? " · automatic" : ""}
                  </p>
                </div>
                {!e.source_event_id && (
                  <button
                    onClick={() => setDeleteTarget(e)}
                    className="p-1.5 rounded-lg text-white/20 hover:text-red-400 hover:bg-red-400/10 transition-colors"
                    aria-label="Delete event"
                  >
                    <Trash2 size={13} />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="card mt-4">
        <h3 className="text-sm font-semibold text-white mb-3">Audit trail</h3>
        {auditEntries.length === 0 ? (
          <p className="text-xs text-white/30 text-center py-4">
            No audited match actions yet
          </p>
        ) : (
          <div className="space-y-2">
            {auditEntries.map((entry) => (
              <div
                key={entry.id}
                className="border-b border-white/5 pb-2 last:border-0 last:pb-0"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs font-medium text-white/60">
                    {entry.action.replaceAll(".", " ")}
                  </p>
                  <time className="text-[10px] text-white/25">
                    {new Date(entry.created_at).toLocaleString("en-GB")}
                  </time>
                </div>
                <p className="mt-0.5 text-[11px] text-white/30">
                  {entry.actor_name ?? "Former user"} · {entry.actor_role ?? "unknown role"}
                </p>
                {entry.reason && (
                  <p className="mt-1 text-[11px] text-amber-300/70">
                    Override: {entry.reason}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function PeriodButton({
  label,
  onClick,
  disabled,
  accent,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  accent?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "py-3 rounded-xl border text-sm font-semibold transition-all disabled:opacity-40 disabled:cursor-not-allowed",
        accent
          ? "border-green-500/30 bg-green-500/10 text-green-400 hover:bg-green-500/20"
          : "border-white/10 text-white/70 hover:border-white/20 hover:bg-white/5"
      )}
    >
      {label}
    </button>
  );
}

function ClubInfo({
  club, score, reverse = false,
}: {
  club: { name: string; short_name: string | null; logo_url: string | null };
  score: number;
  reverse?: boolean;
}) {
  return (
    <div className={cn("flex items-center gap-2 flex-1", reverse && "flex-row-reverse")}>
      <div className="w-10 h-10 rounded-xl bg-dark-600 border border-white/10 flex items-center justify-center overflow-hidden flex-shrink-0">
        {club.logo_url ? (
          <Image src={club.logo_url} alt={club.name} width={40} height={40} className="object-contain" />
        ) : (
          <span className="text-[10px] font-bold text-white/40">
            {(club.short_name ?? club.name).slice(0, 3).toUpperCase()}
          </span>
        )}
      </div>
      <div className={cn("min-w-0", reverse && "text-right")}>
        <p className="text-xs font-medium text-white truncate">{club.short_name ?? club.name}</p>
        <p className="text-2xl font-bold text-white tabular-nums">{score}</p>
      </div>
    </div>
  );
}
