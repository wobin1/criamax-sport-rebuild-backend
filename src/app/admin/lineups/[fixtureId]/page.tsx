"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  auth,
  clubs as clubsApi,
  fixtures as fixturesApi,
  DROPDOWN_PAGE_SIZE,
} from "@/lib/api";
import type { Fixture, Lineup, Player, User } from "@/types";
import { FORMATION_KEYS, getFormationSlots } from "@/lib/formations";
import FormationPitch, { type PitchPlayer } from "@/components/lineups/FormationPitch";
import FormationPreviewDrawer from "@/components/lineups/FormationPreviewDrawer";
import SquadPickerModal from "@/components/lineups/SquadPickerModal";
import { ArrowLeft, Eye, Save, Sparkles } from "lucide-react";
import { formatDate, formatTime } from "@/lib/utils";
import { isPlatformOps } from "@/lib/roles";

type SlotMap = Record<string, { player_id: string; offset_x: number; offset_y: number }>;

export default function AdminLineupEditorPage() {
  const { fixtureId } = useParams<{ fixtureId: string }>();
  const [user, setUser] = useState<User | null>(null);
  const [fixture, setFixture] = useState<Fixture | null>(null);
  const [clubId, setClubId] = useState("");
  const [squad, setSquad] = useState<Player[]>([]);
  const [formation, setFormation] = useState("4-3-3");
  const [slots, setSlots] = useState<SlotMap>({});
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [savedLineup, setSavedLineup] = useState<Lineup | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [squadPickerOpen, setSquadPickerOpen] = useState(false);
  const [dragSlot, setDragSlot] = useState<string | null>(null);

  const managed = useMemo(() => new Set(user?.club_ids ?? []), [user]);

  const availableClubs = useMemo(() => {
    if (!fixture) return [];
    const sides = [fixture.home_club, fixture.away_club];
    if (isPlatformOps(user?.role)) return sides;
    return sides.filter((c) => managed.has(c.id));
  }, [fixture, user, managed]);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const [me, fx] = await Promise.all([auth.me(), fixturesApi.get(fixtureId)]);
        setUser(me);
        setFixture(fx);
        const sides = [fx.home_club, fx.away_club];
        const allowed =
          isPlatformOps(me.role)
            ? sides
            : sides.filter((c) => (me.club_ids ?? []).includes(c.id));
        const initial = allowed[0]?.id ?? "";
        setClubId(initial);
      } catch (e: unknown) {
        setError(e instanceof Error ? e.message : "Failed to load fixture");
      } finally {
        setLoading(false);
      }
    })();
  }, [fixtureId]);

  const loadClubData = useCallback(async (cid: string) => {
    if (!cid) return;
    setError("");
    try {
      const [sq, lineup] = await Promise.all([
        clubsApi.squad(cid, { limit: DROPDOWN_PAGE_SIZE }),
        fixturesApi.getLineup(fixtureId, cid).catch(() => null),
      ]);
      setSquad(sq.items);
      if (lineup) {
        setFormation(lineup.formation);
        const map: SlotMap = {};
        lineup.players.forEach((p) => {
          map[p.slot_key] = {
            player_id: p.player_id,
            offset_x: p.offset_x,
            offset_y: p.offset_y,
          };
        });
        setSlots(map);
        setSavedLineup(lineup);
      } else {
        setFormation("4-3-3");
        setSlots({});
        setSavedLineup(null);
      }
      setSelectedSlot(null);
      setSquadPickerOpen(false);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to load squad");
    }
  }, [fixtureId]);

  useEffect(() => {
    if (clubId) loadClubData(clubId);
  }, [clubId, loadClubData]);

  // Clear assignments that don't belong to new formation slots
  useEffect(() => {
    const keys = new Set(getFormationSlots(formation).map((s) => s.key));
    setSlots((prev) => {
      const next: SlotMap = {};
      Object.entries(prev).forEach(([k, v]) => {
        if (keys.has(k)) next[k] = v;
      });
      return next;
    });
    setSelectedSlot(null);
    setSquadPickerOpen(false);
  }, [formation]);

  const assignedIds = useMemo(
    () => new Set(Object.values(slots).map((s) => s.player_id)),
    [slots]
  );

  const pitchPlayers: PitchPlayer[] = useMemo(() => {
    return getFormationSlots(formation).map((s) => {
      const a = slots[s.key];
      const p = a ? squad.find((x) => x.id === a.player_id) : undefined;
      return {
        slot_key: s.key,
        full_name: p?.full_name,
        jersey_number: p?.jersey_number,
        photo_url: p?.photo_url,
        offset_x: a?.offset_x ?? 0,
        offset_y: a?.offset_y ?? 0,
      };
    });
  }, [formation, slots, squad]);

  function assignPlayer(playerId: string) {
    if (!selectedSlot) return;
    setSlots((prev) => {
      const next = { ...prev };
      // Remove player from any other slot
      Object.keys(next).forEach((k) => {
        if (next[k].player_id === playerId) delete next[k];
      });
      next[selectedSlot] = {
        player_id: playerId,
        offset_x: next[selectedSlot]?.offset_x ?? 0,
        offset_y: next[selectedSlot]?.offset_y ?? 0,
      };
      return next;
    });
    setSquadPickerOpen(false);
  }

  function clearSlot(slotKey: string) {
    setSlots((prev) => {
      const next = { ...prev };
      delete next[slotKey];
      return next;
    });
  }

  function nudge(dx: number, dy: number) {
    if (!selectedSlot || !slots[selectedSlot]) return;
    setSlots((prev) => {
      const cur = prev[selectedSlot];
      if (!cur) return prev;
      return {
        ...prev,
        [selectedSlot]: {
          ...cur,
          offset_x: Math.max(-12, Math.min(12, cur.offset_x + dx)),
          offset_y: Math.max(-12, Math.min(12, cur.offset_y + dy)),
        },
      };
    });
  }

  async function handleSave() {
    const expected = getFormationSlots(formation);
    if (Object.keys(slots).length !== expected.length) {
      setError(`Assign all ${expected.length} starting players before saving.`);
      return;
    }
    setSaving(true);
    setError("");
    try {
      const lineup = await fixturesApi.saveLineup(fixtureId, clubId, {
        formation,
        players: expected.map((s) => ({
          player_id: slots[s.key].player_id,
          slot_key: s.key,
          offset_x: slots[s.key].offset_x,
          offset_y: slots[s.key].offset_y,
        })),
      });
      setSavedLineup(lineup);
      setPreviewOpen(true);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  function openPreview() {
    const expected = getFormationSlots(formation);
    if (Object.keys(slots).length !== expected.length) {
      if (savedLineup) {
        setPreviewOpen(true);
      }
      return;
    }
    const club = availableClubs.find((c) => c.id === clubId);
    const local: Lineup = {
      id: savedLineup?.id ?? "preview",
      fixture_id: fixtureId,
      club_id: clubId,
      club_name: club?.name ?? savedLineup?.club_name ?? "",
      club_short_name: club?.short_name ?? savedLineup?.club_short_name ?? null,
      club_logo_url: club?.logo_url ?? savedLineup?.club_logo_url ?? null,
      formation,
      updated_at: new Date().toISOString(),
      players: expected.map((s) => {
        const a = slots[s.key];
        const p = squad.find((x) => x.id === a.player_id)!;
        return {
          player_id: p.id,
          full_name: p.full_name,
          jersey_number: p.jersey_number,
          photo_url: p.photo_url,
          position: p.position,
          slot_key: s.key,
          slot_label: s.label,
          x: s.x,
          y: s.y,
          offset_x: a.offset_x,
          offset_y: a.offset_y,
          is_starter: true,
        };
      }),
    };
    setSavedLineup(local);
    setPreviewOpen(true);
  }

  // Soft drag within slot (hybrid offsets). Short tap opens squad picker (mobile).
  const dragOrigin = useRef({ x: 0, y: 0 });
  const dragMoved = useRef(false);

  function onPitchPointerDown(slotKey: string, e: React.PointerEvent) {
    if (!slots[slotKey]) {
      setSelectedSlot(slotKey);
      setSquadPickerOpen(true);
      return;
    }
    setSelectedSlot(slotKey);
    setDragSlot(slotKey);
    dragMoved.current = false;
    dragOrigin.current = { x: e.clientX, y: e.clientY };
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
  }

  function onPitchPointerMove(e: React.PointerEvent) {
    if (!dragSlot) return;
    if (
      !dragMoved.current &&
      (Math.abs(e.clientX - dragOrigin.current.x) > 4 ||
        Math.abs(e.clientY - dragOrigin.current.y) > 4)
    ) {
      dragMoved.current = true;
    }
    const pitch = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const slot = getFormationSlots(formation).find((s) => s.key === dragSlot);
    if (!slot) return;
    const px = ((e.clientX - pitch.left) / pitch.width) * 100;
    const pyFromBottom = (1 - (e.clientY - pitch.top) / pitch.height) * 100;
    const ox = Math.max(-12, Math.min(12, px - slot.x));
    const oy = Math.max(-12, Math.min(12, pyFromBottom - slot.y));
    setSlots((prev) => {
      const cur = prev[dragSlot];
      if (!cur) return prev;
      return { ...prev, [dragSlot]: { ...cur, offset_x: ox, offset_y: oy } };
    });
  }

  function onPitchPointerUp() {
    if (dragSlot && !dragMoved.current) {
      setSquadPickerOpen(true);
    }
    setDragSlot(null);
    dragMoved.current = false;
  }

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-7 w-7 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
      </div>
    );
  }

  if (!fixture || availableClubs.length === 0) {
    return (
      <div className="space-y-4">
        <Link href="/admin/lineups" className="inline-flex items-center gap-1.5 text-sm text-brand-400">
          <ArrowLeft size={14} /> Lineups
        </Link>
        <p className="text-white/50">{error || "You cannot set a lineup for this fixture."}</p>
      </div>
    );
  }

  const filled = Object.keys(slots).length;
  const total = getFormationSlots(formation).length;

  return (
    <>
      <FormationPreviewDrawer
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        lineup={savedLineup}
      />

      <SquadPickerModal
        open={squadPickerOpen}
        onClose={() => setSquadPickerOpen(false)}
        slotKey={selectedSlot}
        squad={squad}
        assignedIds={assignedIds}
        onAssign={assignPlayer}
      />

      <div className="space-y-5 animate-fade-in">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <Link
              href="/admin/lineups"
              className="mb-3 inline-flex items-center gap-1.5 text-sm text-white/35 hover:text-white/70"
            >
              <ArrowLeft size={14} /> Lineups
            </Link>
            <h1 className="text-xl sm:text-2xl font-bold text-white">
              {fixture.home_club.short_name ?? fixture.home_club.name}
              <span className="mx-2 text-white/25">vs</span>
              {fixture.away_club.short_name ?? fixture.away_club.name}
            </h1>
            <p className="mt-1 text-sm text-white/40">
              {formatDate(fixture.match_date, "dd MMM yyyy")}
              {fixture.match_time ? ` · ${formatTime(fixture.match_time)}` : ""}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={openPreview} className="btn-secondary" disabled={filled === 0}>
              <Eye size={15} /> Preview
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving || filled !== total}
              className="btn-primary"
            >
              <Save size={15} />
              {saving ? "Saving…" : "Save lineup"}
            </button>
          </div>
        </div>

        {error && (
          <p className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-3">
          {availableClubs.length > 1 && (
            <select
              value={clubId}
              onChange={(e) => setClubId(e.target.value)}
              className="select max-w-xs"
            >
              {availableClubs.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          )}
          <select
            value={formation}
            onChange={(e) => setFormation(e.target.value)}
            className="select max-w-[140px]"
          >
            {FORMATION_KEYS.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
          <span className="text-xs text-white/35">
            {filled}/{total} starters
          </span>
          {selectedSlot && slots[selectedSlot] && (
            <div className="flex items-center gap-1">
              <span className="mr-1 text-[10px] uppercase tracking-wider text-white/30">Nudge</span>
              {[
                ["←", -1, 0],
                ["→", 1, 0],
                ["↑", 0, 1],
                ["↓", 0, -1],
              ].map(([label, dx, dy]) => (
                <button
                  key={label as string}
                  type="button"
                  onClick={() => nudge(dx as number, dy as number)}
                  className="rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-xs text-white/60 hover:bg-white/10"
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(260px,0.85fr)] lg:items-start">
          {/* Pitch — prioritized full width on mobile/tablet */}
          <div className="min-w-0">
            <div
              className="relative mx-auto w-full max-w-xl lg:max-w-none"
              onPointerMove={onPitchPointerMove}
              onPointerUp={onPitchPointerUp}
              onPointerLeave={onPitchPointerUp}
            >
              <FormationPitch
                formation={formation}
                players={pitchPlayers}
                selectedSlot={selectedSlot}
                interactive
                onSlotClick={(key) => {
                  setSelectedSlot(key);
                  setSquadPickerOpen(true);
                }}
              />
              <div className="pointer-events-none absolute inset-0">
                {getFormationSlots(formation).map((s) => {
                  const a = slots[s.key];
                  if (!a) return null;
                  const x = Math.min(96, Math.max(4, s.x + a.offset_x));
                  const y = Math.min(96, Math.max(4, 100 - (s.y + a.offset_y)));
                  return (
                    <button
                      key={`drag-${s.key}`}
                      type="button"
                      className="pointer-events-auto absolute h-12 w-12 -translate-x-1/2 -translate-y-1/2 cursor-grab active:cursor-grabbing"
                      style={{ left: `${x}%`, top: `${y}%` }}
                      onPointerDown={(e) => onPitchPointerDown(s.key, e)}
                      aria-label={`Adjust ${s.key}`}
                    />
                  );
                })}
              </div>
            </div>
            {selectedSlot && (
              <div className="mt-3 flex items-center justify-between gap-3">
                <p className="text-xs text-white/40">
                  <Sparkles size={12} className="mr-1 inline text-brand-400" />
                  Slot <span className="font-semibold text-white">{selectedSlot}</span>
                  {slots[selectedSlot]
                    ? " — drag marker or nudge to fine-tune"
                    : " — tap a player to assign"}
                </p>
                <div className="flex items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => setSquadPickerOpen(true)}
                    className="text-xs text-brand-400 hover:underline lg:hidden"
                  >
                    Pick player
                  </button>
                  {slots[selectedSlot] && (
                    <button
                      type="button"
                      onClick={() => clearSlot(selectedSlot)}
                      className="text-xs text-red-400 hover:underline"
                    >
                      Clear slot
                    </button>
                  )}
                </div>
              </div>
            )}
            {!selectedSlot && (
              <p className="mt-3 text-xs text-white/35 lg:hidden">
                Tap a pitch position to assign a player from the squad.
              </p>
            )}
          </div>

          {/* Squad list — desktop sidebar only */}
          <div className="card hidden max-h-[70vh] overflow-y-auto p-0 lg:block">
            <div className="sticky top-0 z-10 border-b border-white/5 bg-dark-800/95 px-4 py-3 backdrop-blur">
              <p className="text-xs font-semibold uppercase tracking-widest text-white/35">
                Squad {selectedSlot ? `· tap to fill ${selectedSlot}` : "· select a pitch slot"}
              </p>
            </div>
            {squad.length === 0 ? (
              <p className="p-6 text-sm text-white/35">No players in this club squad.</p>
            ) : (
              squad.map((p) => {
                const used = assignedIds.has(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    disabled={!selectedSlot}
                    onClick={() => assignPlayer(p.id)}
                    className={`flex w-full items-center gap-3 px-4 py-3 text-left transition-colors ${
                      used ? "opacity-40" : "hover:bg-white/[0.03]"
                    } ${!selectedSlot ? "cursor-default" : ""} border-b border-white/5 last:border-0`}
                  >
                    <span className="w-7 text-right text-xs font-bold tabular-nums text-brand-400">
                      {p.jersey_number != null ? `#${p.jersey_number}` : "—"}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-white">{p.full_name}</p>
                      <p className="text-xs capitalize text-white/30">{p.position ?? "—"}</p>
                    </div>
                    {used && <span className="text-[10px] font-bold uppercase text-white/25">In XI</span>}
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>
    </>
  );
}
