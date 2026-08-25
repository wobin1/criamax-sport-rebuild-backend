"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { clubs as clubsApi, media as mediaApi, PAGE_SIZE, errorMessage } from "@/lib/api";
import type { Club } from "@/types";
import { Plus, Trash2, Pencil, Shield, Eye, ImageIcon, Loader2, X } from "lucide-react";
import ConfirmModal from "@/components/ui/ConfirmModal";
import EmptyState from "@/components/ui/EmptyState";
import Pagination from "@/components/ui/Pagination";
import { useToast } from "@/components/ui/ToastProvider";

const emptyForm = {
  name: "",
  short_name: "",
  home_ground: "",
  founded_year: "",
  description: "",
  logo_url: "",
  is_active: true,
};

export default function AdminClubsPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { error: toastError, success: toastSuccess } = useToast();
  const [clubList, setClubList] = useState<Club[]>([]);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<Club | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Club | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [logoUploading, setLogoUploading] = useState(false);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const editHandled = useRef(false);

  const load = useCallback(async (pageOffset = offset) => {
    setLoading(true);
    try {
      const page = await clubsApi.list(false, { limit: PAGE_SIZE, offset: pageOffset });
      setClubList(page.items);
      setTotal(page.total);
      setOffset(page.offset);
      setError("");
    } catch (e: unknown) {
      const msg = errorMessage(e, "Could not load clubs");
      setError(msg);
      toastError(msg);
      setClubList([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [offset, toastError]);

  useEffect(() => {
    load(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function setField<K extends keyof typeof form>(key: K, val: (typeof form)[K]) {
    setForm((p) => ({ ...p, [key]: val }));
  }

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setShowForm(true);
  }

  function openEdit(c: Club) {
    setEditing(c);
    setForm({
      name: c.name,
      short_name: c.short_name ?? "",
      home_ground: c.home_ground ?? "",
      founded_year: c.founded_year?.toString() ?? "",
      description: c.description ?? "",
      logo_url: c.logo_url ?? "",
      is_active: c.is_active,
    });
    setShowForm(true);
  }

  useEffect(() => {
    const editId = searchParams.get("edit");
    if (!editId || editHandled.current) return;
    let cancelled = false;
    (async () => {
      const fromList = clubList.find((c) => c.id === editId);
      const club = fromList ?? (await clubsApi.get(editId).catch(() => null));
      if (cancelled || !club) return;
      editHandled.current = true;
      openEdit(club);
      router.replace("/admin/clubs", { scroll: false });
    })();
    return () => {
      cancelled = true;
    };
  }, [searchParams, clubList, router]);

  async function handleLogoUpload(file: File) {
    setLogoUploading(true);
    setError("");
    try {
      const { url } = await mediaApi.upload(file);
      setField("logo_url", url);
    } catch (e: unknown) {
      setError(errorMessage(e, "Logo upload failed"));
    } finally {
      setLogoUploading(false);
      if (logoInputRef.current) logoInputRef.current.value = "";
    }
  }

  async function handleSave() {
    if (!form.name.trim()) return;
    setSaving(true);
    setError("");
    try {
      const data = {
        name: form.name.trim(),
        short_name: form.short_name.trim() || null,
        home_ground: form.home_ground.trim() || null,
        founded_year: form.founded_year ? Number(form.founded_year) : null,
        description: form.description.trim() || null,
        logo_url: form.logo_url || null,
        ...(editing ? { is_active: form.is_active } : {}),
      };
      if (editing) {
        await clubsApi.update(editing.id, data);
      } else {
        await clubsApi.create(data);
      }
      await load(0);
      setShowForm(false);
      toastSuccess(editing ? "Club updated" : "Club created");
    } catch (e: unknown) {
      setError(errorMessage(e, "Could not save club"));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    try {
      await clubsApi.delete(deleteTarget.id);
      setDeleteTarget(null);
      const nextOffset = clubList.length === 1 && offset > 0 ? Math.max(0, offset - PAGE_SIZE) : offset;
      await load(nextOffset);
      toastSuccess("Club deleted");
    } catch (e: unknown) {
      toastError(errorMessage(e, "Could not delete club"));
      setDeleteTarget(null);
    }
  }

  return (
    <>
      {deleteTarget && (
        <ConfirmModal
          title="Delete Club"
          message={`Are you sure you want to delete "${deleteTarget.name}"? This cannot be undone.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Clubs</h1>
            <p className="text-sm text-white/40 mt-1">{total} clubs registered</p>
          </div>
          <button onClick={openCreate} className="btn-primary">
            <Plus size={16} /> Add Club
          </button>
        </div>

        {showForm && (
          <div className="card space-y-4">
            <h2 className="font-semibold text-white">{editing ? "Edit Club" : "New Club"}</h2>
            {error && <p className="text-red-400 text-sm">{error}</p>}

            <div className="flex items-start gap-4">
              <div className="w-16 h-16 rounded-xl bg-dark-600 border border-white/10 flex items-center justify-center overflow-hidden flex-shrink-0 relative group">
                {form.logo_url ? (
                  <>
                    <img src={form.logo_url} alt="" className="w-full h-full object-contain" />
                    <button
                      type="button"
                      onClick={() => setField("logo_url", "")}
                      className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X size={14} className="text-white" />
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    disabled={logoUploading}
                    onClick={() => logoInputRef.current?.click()}
                    className="text-white/25 hover:text-white/50 transition-colors"
                  >
                    {logoUploading ? <Loader2 size={16} className="animate-spin" /> : <ImageIcon size={16} />}
                  </button>
                )}
                <input
                  ref={logoInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleLogoUpload(f);
                  }}
                />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-white/40 mb-1">Club logo</p>
                <button
                  type="button"
                  disabled={logoUploading}
                  onClick={() => logoInputRef.current?.click()}
                  className="text-xs text-brand-400 hover:text-brand-300 disabled:opacity-40"
                >
                  {logoUploading ? "Uploading…" : form.logo_url ? "Change logo" : "Upload logo"}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label">Name *</label>
                <input
                  value={form.name}
                  onChange={(e) => setField("name", e.target.value)}
                  className="input"
                  placeholder="Club Name"
                />
              </div>
              <div>
                <label className="label">Short Name</label>
                <input
                  value={form.short_name}
                  onChange={(e) => setField("short_name", e.target.value)}
                  className="input"
                  placeholder="ABC"
                  maxLength={5}
                />
              </div>
              <div>
                <label className="label">Home Ground</label>
                <input
                  value={form.home_ground}
                  onChange={(e) => setField("home_ground", e.target.value)}
                  className="input"
                  placeholder="Stadium name"
                />
              </div>
              <div>
                <label className="label">Founded Year</label>
                <input
                  type="number"
                  min={1800}
                  max={new Date().getFullYear()}
                  value={form.founded_year}
                  onChange={(e) => setField("founded_year", e.target.value)}
                  className="input"
                  placeholder="e.g. 1998"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="label">Description</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setField("description", e.target.value)}
                  className="input min-h-[88px] resize-y"
                  placeholder="Short club bio…"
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
                    Active club
                  </label>
                </div>
              )}
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={handleSave}
                disabled={saving || !form.name.trim()}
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
        ) : clubList.length === 0 ? (
          <EmptyState
            icon={Shield}
            title="No Clubs Added Yet"
            message="Add your first club using the button above to get started."
            size="sm"
          />
        ) : (
          <>
            <div className="card overflow-hidden p-0">
              {clubList.map((c, i) => (
                <div
                  key={c.id}
                  className={`flex items-center gap-4 px-5 py-4 ${i < clubList.length - 1 ? "border-b border-white/5" : ""}`}
                >
                  <div className="w-9 h-9 rounded-lg bg-dark-600 border border-white/10 flex items-center justify-center overflow-hidden flex-shrink-0">
                    {c.logo_url ? (
                      <img src={c.logo_url} alt="" className="w-full h-full object-contain" />
                    ) : (
                      <Shield size={14} className="text-brand-400" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">{c.name}</p>
                    <p className="text-xs text-white/30 truncate">
                      {[c.home_ground, c.founded_year ? `Est. ${c.founded_year}` : null]
                        .filter(Boolean)
                        .join(" · ") || "No details yet"}
                    </p>
                  </div>
                  {c.short_name && (
                    <span className="badge bg-brand-600/20 text-brand-400">{c.short_name}</span>
                  )}
                  {!c.is_active && (
                    <span className="badge bg-white/5 text-white/30">Inactive</span>
                  )}
                  <Link
                    href={`/admin/clubs/${c.id}`}
                    className="p-1.5 rounded-lg text-white/30 hover:text-brand-400 hover:bg-brand-400/10 transition-colors"
                    title="View club"
                  >
                    <Eye size={14} />
                  </Link>
                  <button
                    onClick={() => openEdit(c)}
                    className="p-1.5 rounded-lg text-white/30 hover:text-brand-400 hover:bg-brand-400/10 transition-colors"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    onClick={() => setDeleteTarget(c)}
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
