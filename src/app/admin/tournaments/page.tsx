"use client";

import { useCallback, useEffect, useState } from "react";
import { tournaments as tournamentsApi, clubs as clubsApi, DROPDOWN_PAGE_SIZE, PAGE_SIZE } from "@/lib/api";
import type { Tournament, Club } from "@/types";
import { Plus, Trash2, Pencil, Trophy, Star } from "lucide-react";
import ConfirmModal from "@/components/ui/ConfirmModal";
import EmptyState from "@/components/ui/EmptyState";
import Pagination from "@/components/ui/Pagination";
import { cn } from "@/lib/utils";

export default function AdminTournamentsPage() {
  const [list, setList] = useState<Tournament[]>([]);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [deleteTarget, setDeleteTarget] = useState<Tournament | null>(null);
  const [clubList, setClubList] = useState<Club[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Tournament | null>(null);
  const [form, setForm] = useState({ name: "", season: "", description: "" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async (pageOffset = 0) => {
    setLoading(true);
    try {
      const [tl, cl] = await Promise.all([
        tournamentsApi.list({ limit: PAGE_SIZE, offset: pageOffset }),
        clubsApi.list(false, { limit: DROPDOWN_PAGE_SIZE }),
      ]);
      setList(tl.items);
      setTotal(tl.total);
      setOffset(tl.offset);
      setClubList(cl.items);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(0); }, [load]);

  function openCreate() {
    setEditing(null);
    setForm({ name: "", season: new Date().getFullYear().toString(), description: "" });
    setShowForm(true);
  }

  function openEdit(t: Tournament) {
    setEditing(t);
    setForm({ name: t.name, season: t.season, description: t.description ?? "" });
    setShowForm(true);
  }

  async function handleSave() {
    if (!form.name.trim()) return;
    setSaving(true); setError("");
    try {
      if (editing) {
        await tournamentsApi.update(editing.id, form);
      } else {
        await tournamentsApi.create(form);
      }
      await load(0);
      setShowForm(false);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    await tournamentsApi.delete(deleteTarget.id);
    setDeleteTarget(null);
    const nextOffset = list.length === 1 && offset > 0 ? Math.max(0, offset - PAGE_SIZE) : offset;
    await load(nextOffset);
  }

  async function setCurrent(id: string) {
    await tournamentsApi.update(id, { is_current: true } as Partial<Tournament>);
    await load(offset);
  }

  return (
    <>
    {deleteTarget && (
      <ConfirmModal
        title="Delete Tournament"
        message={`Are you sure you want to delete "${deleteTarget.name}"? All associated fixtures will also be deleted.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    )}
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Tournaments</h1>
          <p className="text-sm text-white/40 mt-1">{total} tournaments</p>
        </div>
        <button onClick={openCreate} className="btn-primary">
          <Plus size={16} /> New Tournament
        </button>
      </div>

      {showForm && (
        <div className="card space-y-4">
          <h2 className="font-semibold text-white">{editing ? "Edit Tournament" : "New Tournament"}</h2>
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Name *</label>
              <input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} className="input" placeholder="Premier League" />
            </div>
            <div>
              <label className="label">Season *</label>
              <input value={form.season} onChange={e => setForm(p => ({ ...p, season: e.target.value }))} className="input" placeholder="2025" />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Description</label>
              <input value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} className="input" placeholder="Optional description" />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={handleSave} disabled={saving || !form.name.trim()} className="btn-primary">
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
      ) : list.length === 0 ? (
        <EmptyState
          icon={Trophy}
          title="No Tournaments Yet"
          message="Create your first tournament to start managing the season and adding fixtures."
          size="sm"
        />
      ) : (
        <>
          <div className="space-y-3">
            {list.map((t) => (
              <div key={t.id} className={cn("card", t.is_current && "border-brand-500/30 bg-brand-600/5")}>
                <div className="flex items-start gap-3">
                  <Trophy size={18} className={cn("mt-0.5 flex-shrink-0", t.is_current ? "text-brand-400" : "text-white/30")} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm font-semibold text-white">{t.name}</h3>
                      <span className="badge bg-white/5 text-white/40">{t.season}</span>
                      {t.is_current && (
                        <span className="badge bg-brand-600/20 text-brand-400">Current</span>
                      )}
                    </div>
                    {t.description && (
                      <p className="text-xs text-white/30 mt-1">{t.description}</p>
                    )}
                    <p className="text-xs text-white/20 mt-1">{t.club_count ?? 0} clubs enrolled</p>
                  </div>
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    {!t.is_current && (
                      <button
                        onClick={() => setCurrent(t.id)}
                        title="Set as current tournament"
                        className="p-1.5 rounded-lg text-white/30 hover:text-brand-400 hover:bg-brand-400/10 transition-colors"
                      >
                        <Star size={14} />
                      </button>
                    )}
                    <button onClick={() => openEdit(t)} className="p-1.5 rounded-lg text-white/30 hover:text-brand-400 hover:bg-brand-400/10 transition-colors">
                      <Pencil size={14} />
                    </button>
                    <button onClick={() => setDeleteTarget(t)} className="p-1.5 rounded-lg text-white/30 hover:text-red-400 hover:bg-red-400/10 transition-colors">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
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
