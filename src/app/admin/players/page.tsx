"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { players as playersApi, clubs as clubsApi, media as mediaApi, DROPDOWN_PAGE_SIZE, PAGE_SIZE, errorMessage } from "@/lib/api";
import type { Player, Club } from "@/types";
import { Plus, Trash2, Pencil, Users, Eye, ImageIcon, Loader2, X } from "lucide-react";
import ConfirmModal from "@/components/ui/ConfirmModal";
import EmptyState from "@/components/ui/EmptyState";
import Pagination from "@/components/ui/Pagination";
import { useToast } from "@/components/ui/ToastProvider";

const POSITIONS = ["goalkeeper", "defender", "midfielder", "forward"];
const FEET = ["left", "right", "both"];

const emptyForm = {
  full_name: "",
  club_id: "",
  position: "",
  jersey_number: "",
  nationality: "Nigerian",
  date_of_birth: "",
  photo_url: "",
  height_cm: "",
  preferred_foot: "",
  bio: "",
  is_active: true,
};

export default function AdminPlayersPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { error: toastError, success: toastSuccess } = useToast();
  const [playerList, setPlayerList] = useState<Player[]>([]);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [clubList, setClubList] = useState<Club[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<Player | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Player | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [filterClub, setFilterClub] = useState("");
  const [photoUploading, setPhotoUploading] = useState(false);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const editHandled = useRef(false);

  const load = useCallback(async (pageOffset = 0, clubId = filterClub) => {
    setLoading(true);
    try {
      const [pl, cl] = await Promise.all([
        playersApi.list(clubId || undefined, false, { limit: PAGE_SIZE, offset: pageOffset }),
        clubsApi.list(false, { limit: DROPDOWN_PAGE_SIZE }),
      ]);
      setPlayerList(pl.items);
      setTotal(pl.total);
      setOffset(pl.offset);
      setClubList(cl.items);
      setError("");
    } catch (e: unknown) {
      const msg = errorMessage(e, "Could not load players");
      setError(msg);
      toastError(msg);
      setPlayerList([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [filterClub, toastError]);

  useEffect(() => {
    load(0, filterClub);
  }, [filterClub, load]);

  function setField<K extends keyof typeof form>(key: K, val: (typeof form)[K]) {
    setForm((p) => ({ ...p, [key]: val }));
  }

  function openCreate() {
    setEditing(null);
    setForm({ ...emptyForm, club_id: filterClub });
    setShowForm(true);
  }

  function openEdit(p: Player) {
    setEditing(p);
    setForm({
      full_name: p.full_name,
      club_id: p.club_id ?? "",
      position: p.position ?? "",
      jersey_number: p.jersey_number?.toString() ?? "",
      nationality: p.nationality ?? "Nigerian",
      date_of_birth: p.date_of_birth?.slice(0, 10) ?? "",
      photo_url: p.photo_url ?? "",
      height_cm: p.height_cm?.toString() ?? "",
      preferred_foot: p.preferred_foot ?? "",
      bio: p.bio ?? "",
      is_active: p.is_active,
    });
    setShowForm(true);
  }

  useEffect(() => {
    const editId = searchParams.get("edit");
    if (!editId || editHandled.current) return;
    let cancelled = false;
    (async () => {
      const fromList = playerList.find((p) => p.id === editId);
      const player = fromList ?? (await playersApi.get(editId).catch(() => null));
      if (cancelled || !player) return;
      editHandled.current = true;
      openEdit(player);
      router.replace("/admin/players", { scroll: false });
    })();
    return () => {
      cancelled = true;
    };
  }, [searchParams, playerList, router]);

  async function handlePhotoUpload(file: File) {
    setPhotoUploading(true);
    setError("");
    try {
      const { url } = await mediaApi.upload(file);
      setField("photo_url", url);
    } catch (e: unknown) {
      setError(errorMessage(e, "Photo upload failed"));
    } finally {
      setPhotoUploading(false);
      if (photoInputRef.current) photoInputRef.current.value = "";
    }
  }

  async function handleSave() {
    if (!form.full_name.trim() || !form.club_id) return;
    setSaving(true);
    setError("");
    try {
      // Only send fields with real values so PATCH actually writes photo/DOB/etc.
      const data: Record<string, unknown> = {
        full_name: form.full_name.trim(),
        club_id: form.club_id,
        nationality: form.nationality.trim() || "Nigerian",
      };
      if (form.position) data.position = form.position;
      if (form.jersey_number !== "") data.jersey_number = Number(form.jersey_number);
      if (form.date_of_birth) data.date_of_birth = form.date_of_birth;
      if (form.photo_url) data.photo_url = form.photo_url;
      if (form.height_cm !== "") data.height_cm = Number(form.height_cm);
      if (form.preferred_foot) data.preferred_foot = form.preferred_foot;
      if (form.bio.trim()) data.bio = form.bio.trim();
      if (editing) data.is_active = form.is_active;

      if (editing) {
        await playersApi.update(editing.id, data);
      } else {
        await playersApi.create(data);
      }
      await load(0);
      setShowForm(false);
      toastSuccess(editing ? "Player updated" : "Player created");
    } catch (e: unknown) {
      setError(errorMessage(e, "Failed to save player"));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    try {
      await playersApi.delete(deleteTarget.id);
      setDeleteTarget(null);
      const nextOffset = playerList.length === 1 && offset > 0 ? Math.max(0, offset - PAGE_SIZE) : offset;
      await load(nextOffset);
      toastSuccess("Player deleted");
    } catch (e: unknown) {
      toastError(errorMessage(e, "Could not delete player"));
      setDeleteTarget(null);
    }
  }

  return (
    <>
      {deleteTarget && (
        <ConfirmModal
          title="Delete Player"
          message={`Are you sure you want to delete "${deleteTarget.full_name}"? This cannot be undone.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Players</h1>
            <p className="text-sm text-white/40 mt-1">{total} players</p>
          </div>
          <button onClick={openCreate} className="btn-primary">
            <Plus size={16} /> Add Player
          </button>
        </div>

        <div className="flex items-center gap-3">
          <label className="label mb-0">Filter by club:</label>
          <select
            value={filterClub}
            onChange={(e) => setFilterClub(e.target.value)}
            className="select max-w-xs"
          >
            <option value="">All clubs</option>
            {clubList.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {showForm && (
          <div className="card space-y-4">
            <h2 className="font-semibold text-white">{editing ? "Edit Player" : "New Player"}</h2>
            {error && <p className="text-red-400 text-sm">{error}</p>}

            <div className="flex items-start gap-4">
              <div className="w-16 h-16 rounded-xl bg-dark-600 border border-white/10 flex items-center justify-center overflow-hidden flex-shrink-0 relative group">
                {form.photo_url ? (
                  <>
                    <img src={form.photo_url} alt="" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setField("photo_url", "")}
                      className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X size={14} className="text-white" />
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    disabled={photoUploading}
                    onClick={() => photoInputRef.current?.click()}
                    className="text-white/25 hover:text-white/50 transition-colors"
                  >
                    {photoUploading ? <Loader2 size={16} className="animate-spin" /> : <ImageIcon size={16} />}
                  </button>
                )}
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handlePhotoUpload(f);
                  }}
                />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-white/40 mb-1">Player photo</p>
                <button
                  type="button"
                  disabled={photoUploading}
                  onClick={() => photoInputRef.current?.click()}
                  className="text-xs text-brand-400 hover:text-brand-300 disabled:opacity-40"
                >
                  {photoUploading ? "Uploading…" : form.photo_url ? "Change photo" : "Upload photo"}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label">Full Name *</label>
                <input
                  value={form.full_name}
                  onChange={(e) => setField("full_name", e.target.value)}
                  className="input"
                  placeholder="Player Name"
                />
              </div>
              <div>
                <label className="label">Club *</label>
                <select
                  value={form.club_id}
                  onChange={(e) => setField("club_id", e.target.value)}
                  className="select"
                >
                  <option value="">Select club</option>
                  {clubList.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Position</label>
                <select
                  value={form.position}
                  onChange={(e) => setField("position", e.target.value)}
                  className="select"
                >
                  <option value="">Select position</option>
                  {POSITIONS.map((pos) => (
                    <option key={pos} value={pos}>
                      {pos.charAt(0).toUpperCase() + pos.slice(1)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Jersey Number</label>
                <input
                  type="number"
                  min={1}
                  max={99}
                  value={form.jersey_number}
                  onChange={(e) => setField("jersey_number", e.target.value)}
                  className="input"
                  placeholder="#"
                />
              </div>
              <div>
                <label className="label">Date of Birth</label>
                <input
                  type="date"
                  value={form.date_of_birth}
                  onChange={(e) => setField("date_of_birth", e.target.value)}
                  className="input"
                />
              </div>
              <div>
                <label className="label">Nationality</label>
                <input
                  value={form.nationality}
                  onChange={(e) => setField("nationality", e.target.value)}
                  className="input"
                  placeholder="Nigerian"
                />
              </div>
              <div>
                <label className="label">Height (cm)</label>
                <input
                  type="number"
                  min={100}
                  max={250}
                  value={form.height_cm}
                  onChange={(e) => setField("height_cm", e.target.value)}
                  className="input"
                  placeholder="e.g. 178"
                />
              </div>
              <div>
                <label className="label">Preferred Foot</label>
                <select
                  value={form.preferred_foot}
                  onChange={(e) => setField("preferred_foot", e.target.value)}
                  className="select"
                >
                  <option value="">Not set</option>
                  {FEET.map((f) => (
                    <option key={f} value={f}>
                      {f.charAt(0).toUpperCase() + f.slice(1)}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="label">Bio</label>
                <textarea
                  value={form.bio}
                  onChange={(e) => setField("bio", e.target.value)}
                  className="input min-h-[88px] resize-y"
                  placeholder="Short player bio…"
                  rows={3}
                />
              </div>
              {editing && (
                <div className="sm:col-span-2">
                  <label className="inline-flex items-center gap-2 text-sm text-white/70 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.is_active}
                      onChange={(e) => setField("is_active", e.target.checked)}
                      className="rounded border-white/20 bg-dark-600"
                    />
                    Active player
                  </label>
                </div>
              )}
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={handleSave}
                disabled={saving || !form.full_name.trim() || !form.club_id}
                className="btn-primary"
              >
                {saving ? "Saving…" : "Save"}
              </button>
              <button onClick={() => setShowForm(false)} className="btn-secondary">
                Cancel
              </button>
            </div>
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center h-40">
            <div className="w-7 h-7 rounded-full border-2 border-brand-500 border-t-transparent animate-spin" />
          </div>
        ) : playerList.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No Players Found"
            message={
              filterClub
                ? "No players are registered for this club yet."
                : "Add players and assign them to clubs using the button above."
            }
            size="sm"
          />
        ) : (
          <>
            <div className="card overflow-hidden p-0">
              {playerList.map((p, i) => (
                <div
                  key={p.id}
                  className={`flex items-center gap-3 px-5 py-3.5 ${i < playerList.length - 1 ? "border-b border-white/5" : ""}`}
                >
                  <div className="w-8 h-8 rounded-lg bg-dark-600 border border-white/10 flex items-center justify-center overflow-hidden flex-shrink-0">
                    {p.photo_url ? (
                      <img src={p.photo_url} alt="" className="w-full h-full object-cover" />
                    ) : p.jersey_number != null ? (
                      <span className="text-[10px] font-bold text-brand-400">#{p.jersey_number}</span>
                    ) : (
                      <Users size={12} className="text-white/25" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/admin/players/${p.id}`}
                      className="text-sm font-medium text-white hover:text-brand-400 transition-colors"
                    >
                      {p.full_name}
                    </Link>
                    <p className="text-xs text-white/30 truncate">
                      {[
                        p.club_name,
                        p.position,
                        p.date_of_birth
                          ? new Date(p.date_of_birth).toLocaleDateString("en-GB", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })
                          : null,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </div>
                  {p.nationality && (
                    <span className="text-xs text-white/30 hidden sm:inline">{p.nationality}</span>
                  )}
                  {!p.is_active && (
                    <span className="badge bg-white/5 text-white/30">Inactive</span>
                  )}
                  <Link
                    href={`/admin/players/${p.id}`}
                    className="p-1.5 rounded-lg text-white/30 hover:text-brand-400 hover:bg-brand-400/10 transition-colors"
                    title="View profile"
                  >
                    <Eye size={14} />
                  </Link>
                  <button
                    onClick={() => openEdit(p)}
                    className="p-1.5 rounded-lg text-white/30 hover:text-brand-400 hover:bg-brand-400/10 transition-colors"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    onClick={() => setDeleteTarget(p)}
                    className="p-1.5 rounded-lg text-white/30 hover:text-red-400 hover:bg-red-400/10 transition-colors"
                  >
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
