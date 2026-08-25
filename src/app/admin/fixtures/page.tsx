"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { fixtures as fixturesApi, clubs as clubsApi, tournaments, DROPDOWN_PAGE_SIZE, PAGE_SIZE, errorMessage } from "@/lib/api";
import type { Fixture, FixtureStatus, Club, Tournament } from "@/types";
import { Plus, Trash2, Calendar, Zap, Eye } from "lucide-react";
import ConfirmModal from "@/components/ui/ConfirmModal";
import EmptyState from "@/components/ui/EmptyState";
import Pagination from "@/components/ui/Pagination";
import StatusSelect from "@/components/ui/StatusSelect";
import { useToast } from "@/components/ui/ToastProvider";
import { formatDate, formatTime, getStatusColor, cn } from "@/lib/utils";

export default function AdminFixturesPage() {
  const { error: toastError, success: toastSuccess } = useToast();
  const [fixtureList, setFixtureList] = useState<Fixture[]>([]);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [clubList, setClubList] = useState<Club[]>([]);
  const [tournament, setTournament] = useState<Tournament | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<Fixture | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<{ home_club_id: string; away_club_id: string; match_date: string; match_time: string; round: string; venue: string; status: FixtureStatus }>({ home_club_id: "", away_club_id: "", match_date: "", match_time: "", round: "", venue: "", status: "scheduled" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async (pageOffset = 0) => {
    setLoading(true);
    setError("");
    try {
      const [t, cl] = await Promise.allSettled([
        tournaments.current(),
        clubsApi.list(false, { limit: DROPDOWN_PAGE_SIZE }),
      ]);
      const tid = t.status === "fulfilled" ? t.value.id : undefined;
      if (t.status === "fulfilled") setTournament(t.value);
      if (cl.status === "fulfilled") setClubList(cl.value.items);
      const fl = await fixturesApi.list(
        { tournament_id: tid },
        { limit: PAGE_SIZE, offset: pageOffset }
      );
      setFixtureList(fl.items);
      setTotal(fl.total);
      setOffset(fl.offset);
    } catch (e: unknown) {
      const msg = errorMessage(e, "Could not load fixtures");
      setError(msg);
      toastError(msg);
      setFixtureList([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [toastError]);

  useEffect(() => { load(0); }, [load]);

  async function handleCreate() {
    if (!form.home_club_id || !form.away_club_id || !form.match_date) return;
    setSaving(true); setError("");
    try {
      await fixturesApi.create({ ...form, tournament_id: tournament?.id });
      await load(0);
      setShowForm(false);
      setForm({ home_club_id: "", away_club_id: "", match_date: "", match_time: "", round: "", venue: "", status: "scheduled" });
      toastSuccess("Fixture created");
    } catch (e: unknown) {
      setError(errorMessage(e, "Could not create fixture"));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    try {
      await fixturesApi.delete(deleteTarget.id);
      setDeleteTarget(null);
      const nextOffset = fixtureList.length === 1 && offset > 0 ? Math.max(0, offset - PAGE_SIZE) : offset;
      await load(nextOffset);
      toastSuccess("Fixture deleted");
    } catch (e: unknown) {
      toastError(errorMessage(e, "Could not delete fixture"));
      setDeleteTarget(null);
    }
  }

  async function updateStatus(id: string, status: string) {
    try {
      await fixturesApi.update(id, { status: status as Fixture["status"] });
      await load(offset);
    } catch (e: unknown) {
      toastError(errorMessage(e, "Could not update status"));
    }
  }

  return (
    <>
    {deleteTarget && (
      <ConfirmModal
        title="Delete Fixture"
        message={`Delete ${deleteTarget.home_club.name} vs ${deleteTarget.away_club.name}? This cannot be undone.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    )}
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Fixtures</h1>
          <p className="text-sm text-white/40 mt-1">{tournament?.name ?? "No active tournament"} · {total} fixtures</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} disabled={!tournament} title={!tournament ? "Create a tournament first" : undefined} className="btn-primary disabled:opacity-40 disabled:cursor-not-allowed">
          <Plus size={16} /> Add Fixture
        </button>
      </div>

      {showForm && (
        <div className="card space-y-4">
          <h2 className="font-semibold text-white">New Fixture</h2>
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Home Club *</label>
              <select value={form.home_club_id} onChange={e => setForm(p => ({ ...p, home_club_id: e.target.value }))} className="select">
                <option value="">Select club</option>
                {clubList.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Away Club *</label>
              <select value={form.away_club_id} onChange={e => setForm(p => ({ ...p, away_club_id: e.target.value }))} className="select">
                <option value="">Select club</option>
                {clubList.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Date *</label>
              <input type="date" value={form.match_date} onChange={e => setForm(p => ({ ...p, match_date: e.target.value }))} className="input" />
            </div>
            <div>
              <label className="label">Time</label>
              <input type="time" value={form.match_time} onChange={e => setForm(p => ({ ...p, match_time: e.target.value }))} className="input" />
            </div>
            <div>
              <label className="label">Round / Matchday</label>
              <input value={form.round} onChange={e => setForm(p => ({ ...p, round: e.target.value }))} className="input" placeholder="Matchday 1" />
            </div>
            <div>
              <label className="label">Venue</label>
              <input value={form.venue} onChange={e => setForm(p => ({ ...p, venue: e.target.value }))} className="input" placeholder="Stadium" />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={handleCreate} disabled={saving} className="btn-primary">
              {saving ? "Saving…" : "Save"}
            </button>
            <button onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center h-40">
          <div className="w-7 h-7 rounded-full border-2 border-brand-500 border-t-transparent animate-spin" />
        </div>
      ) : fixtureList.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No Fixtures Created Yet"
          message="Once clubs are registered, create your first fixture using the button above."
          size="sm"
        />
      ) : (
        <>
          <div className="card overflow-hidden p-0">
            {fixtureList.map((f, i) => (
              <div key={f.id} className={`flex items-center gap-3 px-5 py-3.5 ${i < fixtureList.length - 1 ? "border-b border-white/5" : ""}`}>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">
                    {f.home_club.name} vs {f.away_club.name}
                  </p>
                  <p className="text-xs text-white/30">
                    {formatDate(f.match_date, "dd MMM yyyy")} · {formatTime(f.match_time)} · {f.round}
                  </p>
                </div>
                {f.status === "live" || f.status === "completed" ? (
                  <span className="text-sm font-bold text-white/60 tabular-nums">{f.home_score}–{f.away_score}</span>
                ) : null}
                {f.status === "live" || f.status === "completed" ? (
                  <span className={cn("inline-flex items-center gap-1.5 text-xs rounded-lg px-2.5 py-1 border font-medium capitalize", getStatusColor(f.status))}>
                    {f.status === "live" && <span className="live-dot" />}
                    {f.status}
                  </span>
                ) : (
                  <StatusSelect
                    value={f.status}
                    onChange={(status) => updateStatus(f.id, status)}
                  />
                )}
                {f.status === "live" && (
                  <Link href={`/admin/live-entry/${f.id}`} className="p-1.5 rounded-lg text-green-400 hover:bg-green-400/10 transition-colors">
                    <Zap size={14} />
                  </Link>
                )}
                <Link
                  href={`/admin/fixtures/${f.id}`}
                  className="p-1.5 rounded-lg text-white/30 hover:text-brand-400 hover:bg-brand-400/10 transition-colors"
                  title="View fixture"
                >
                  <Eye size={14} />
                </Link>
                <button onClick={() => setDeleteTarget(f)} className="p-1.5 rounded-lg text-white/30 hover:text-red-400 hover:bg-red-400/10 transition-colors">
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
          <Pagination
            total={total}
            limit={PAGE_SIZE}
            offset={offset}
            onPageChange={(next) => load(next)}
          />
        </>
      )}
    </div>
  </>
  );
}
