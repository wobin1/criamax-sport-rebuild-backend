"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  Copy,
  Loader2,
  Mail,
  Plus,
  RefreshCw,
  Trash2,
  UserCog,
  Users,
  X,
} from "lucide-react";
import {
  clubs as clubsApi,
  DROPDOWN_PAGE_SIZE,
  PAGE_SIZE,
  users as usersApi,
} from "@/lib/api";
import { auth as authApi } from "@/lib/api";
import { canManageAccounts, inviteableRoles, roleLabel } from "@/lib/roles";
import type { Club, Invite, Role, User } from "@/types";
import ConfirmModal from "@/components/ui/ConfirmModal";
import EmptyState from "@/components/ui/EmptyState";
import Pagination from "@/components/ui/Pagination";

const emptyInvite = {
  email: "",
  full_name: "",
  role: "club_manager" as Role,
  club_ids: [] as string[],
};

export default function AdminAccountsPage() {
  const router = useRouter();
  const [me, setMe] = useState<User | null>(null);
  const [userList, setUserList] = useState<User[]>([]);
  const [invites, setInvites] = useState<Invite[]>([]);
  const [clubOptions, setClubOptions] = useState<Club[]>([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [totalInvites, setTotalInvites] = useState(0);
  const [userOffset, setUserOffset] = useState(0);
  const [inviteOffset, setInviteOffset] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showInvite, setShowInvite] = useState(false);
  const [form, setForm] = useState(emptyInvite);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [revokeTarget, setRevokeTarget] = useState<Invite | null>(null);
  const [deactivateTarget, setDeactivateTarget] = useState<User | null>(null);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editName, setEditName] = useState("");
  const [editClubs, setEditClubs] = useState<string[]>([]);

  const allowedRoles = useMemo(
    () => inviteableRoles(me?.role),
    [me?.role]
  );

  const load = useCallback(
    async (uOffset = userOffset, iOffset = inviteOffset) => {
      setLoading(true);
      setError("");
      try {
        const [usersPage, invitesPage] = await Promise.all([
          usersApi.list(undefined, { limit: PAGE_SIZE, offset: uOffset }),
          usersApi.listInvites({ limit: PAGE_SIZE, offset: iOffset }),
        ]);
        setUserList(usersPage.items);
        setTotalUsers(usersPage.total);
        setUserOffset(usersPage.offset);
        setInvites(invitesPage.items);
        setTotalInvites(invitesPage.total);
        setInviteOffset(invitesPage.offset);
      } catch (e: unknown) {
        setError(e instanceof Error ? e.message : "Failed to load accounts");
      } finally {
        setLoading(false);
      }
    },
    [userOffset, inviteOffset]
  );

  useEffect(() => {
    (async () => {
      try {
        const current = await authApi.me();
        setMe(current);
        if (!canManageAccounts(current.role)) {
          router.replace("/admin/dashboard");
          return;
        }
        const clubsPage = await clubsApi.list(true, {
          limit: DROPDOWN_PAGE_SIZE,
          offset: 0,
        });
        setClubOptions(clubsPage.items);
        await load(0, 0);
      } catch {
        router.replace("/admin/login");
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function setField<K extends keyof typeof form>(key: K, val: (typeof form)[K]) {
    setForm((p) => ({ ...p, [key]: val }));
  }

  function toggleClub(id: string) {
    setForm((p) => ({
      ...p,
      club_ids: p.club_ids.includes(id)
        ? p.club_ids.filter((c) => c !== id)
        : [...p.club_ids, id],
    }));
  }

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const invite = await usersApi.invite({
        email: form.email.trim(),
        full_name: form.full_name.trim(),
        role: form.role,
        club_ids: form.role === "club_manager" ? form.club_ids : [],
      });
      setShowInvite(false);
      setForm({
        ...emptyInvite,
        role: allowedRoles[0] ?? "club_manager",
      });
      if (invite.email_sent) {
        setNotice(`Invite sent to ${invite.email}.`);
      } else {
        setNotice(
          `Invite created for ${invite.email}, but email could not be sent. Copy the link below.`
        );
      }
      if (invite.invite_url) {
        await navigator.clipboard.writeText(invite.invite_url).catch(() => {});
        setCopiedId(invite.id);
      }
      await load(0, 0);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Invite failed");
    } finally {
      setSaving(false);
    }
  }

  async function handleResend(invite: Invite) {
    setError("");
    setNotice("");
    try {
      const updated = await usersApi.resendInvite(invite.id);
      setNotice(
        updated.email_sent
          ? `Invite resent to ${updated.email}.`
          : `Invite refreshed for ${updated.email}. Email failed — copy the link.`
      );
      if (updated.invite_url) {
        await navigator.clipboard.writeText(updated.invite_url).catch(() => {});
        setCopiedId(updated.id);
      }
      await load(userOffset, inviteOffset);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Resend failed");
    }
  }

  async function handleRevoke() {
    if (!revokeTarget) return;
    try {
      await usersApi.revokeInvite(revokeTarget.id);
      setRevokeTarget(null);
      setNotice("Invite revoked.");
      await load(userOffset, 0);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Revoke failed");
    }
  }

  async function handleDeactivate() {
    if (!deactivateTarget) return;
    try {
      await usersApi.update(deactivateTarget.id, {
        is_active: !deactivateTarget.is_active,
      });
      setDeactivateTarget(null);
      setNotice(
        deactivateTarget.is_active ? "Account deactivated." : "Account reactivated."
      );
      await load(userOffset, inviteOffset);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Update failed");
    }
  }

  async function handleSaveUser() {
    if (!editingUser) return;
    setSaving(true);
    setError("");
    try {
      await usersApi.update(editingUser.id, {
        full_name: editName.trim(),
        club_ids:
          editingUser.role === "club_manager" ? editClubs : undefined,
      });
      setEditingUser(null);
      setNotice("Account updated.");
      await load(userOffset, inviteOffset);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Update failed");
    } finally {
      setSaving(false);
    }
  }

  async function copyInviteUrl(invite: Invite) {
    try {
      const updated = invite.invite_url
        ? invite
        : await usersApi.inviteLink(invite.id);
      const url = updated.invite_url;
      if (!url) return;
      await navigator.clipboard.writeText(url);
      setCopiedId(invite.id);
      setNotice("Invite link copied.");
      if (!invite.invite_url) {
        await load(userOffset, inviteOffset);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not copy link");
    }
  }

  function clubNames(ids: string[] | undefined) {
    if (!ids?.length) return "—";
    const map = new Map(clubOptions.map((c) => [c.id, c.name]));
    return ids.map((id) => map.get(id) ?? id.slice(0, 8)).join(", ");
  }

  if (!me) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="animate-spin text-brand-500" size={28} />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Accounts</h1>
          <p className="text-sm text-white/40 mt-1">
            Invite staff and manage admin access
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setForm({
              ...emptyInvite,
              role: allowedRoles.includes("club_manager")
                ? "club_manager"
                : allowedRoles[0] ?? "club_manager",
            });
            setShowInvite(true);
            setError("");
          }}
          className="btn-primary"
        >
          <Plus size={16} />
          Invite user
        </button>
      </div>

      {error && (
        <div className="px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          {error}
        </div>
      )}
      {notice && (
        <div className="px-4 py-3 rounded-xl bg-brand-500/10 border border-brand-500/20 text-brand-300 text-sm">
          {notice}
        </div>
      )}

      {/* Users */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-white/60 uppercase tracking-wide">
          Active accounts ({totalUsers})
        </h2>
        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="animate-spin text-brand-500" size={24} />
          </div>
        ) : userList.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No accounts yet"
            message="Invite your first user."
          />
        ) : (
          <div className="space-y-2">
            {userList.map((u) => (
              <div
                key={u.id}
                className="flex flex-col sm:flex-row sm:items-center gap-3 px-4 py-3 rounded-xl bg-dark-800 border border-white/5"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">
                    {u.full_name}
                  </p>
                  <p className="text-xs text-white/40 truncate">{u.email}</p>
                  <p className="text-xs text-white/30 mt-1">
                    {roleLabel(u.role)}
                    {u.role === "club_manager"
                      ? ` · ${clubNames(u.club_ids)}`
                      : ""}
                  </p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span
                    className={`badge text-xs ${
                      u.is_active
                        ? "text-green-400 bg-green-400/10"
                        : "text-white/30 bg-white/5"
                    }`}
                  >
                    {u.is_active ? "Active" : "Disabled"}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingUser(u);
                      setEditName(u.full_name);
                      setEditClubs(u.club_ids ?? []);
                    }}
                    className="p-1.5 rounded-lg text-white/30 hover:text-brand-400 hover:bg-brand-400/10"
                    title="Edit"
                  >
                    <UserCog size={16} />
                  </button>
                  {u.id !== me.id && (
                    <button
                      type="button"
                      onClick={() => setDeactivateTarget(u)}
                      className="p-1.5 rounded-lg text-white/30 hover:text-red-400 hover:bg-red-400/10"
                      title={u.is_active ? "Deactivate" : "Reactivate"}
                    >
                      {u.is_active ? <Trash2 size={16} /> : <RefreshCw size={16} />}
                    </button>
                  )}
                </div>
              </div>
            ))}
            <Pagination
              total={totalUsers}
              limit={PAGE_SIZE}
              offset={userOffset}
              onPageChange={(next) => load(next, inviteOffset)}
            />
          </div>
        )}
      </section>

      {/* Pending invites */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-white/60 uppercase tracking-wide">
          Pending invites ({totalInvites})
        </h2>
        {invites.length === 0 ? (
          <p className="text-sm text-white/30">No pending invites.</p>
        ) : (
          <div className="space-y-2">
            {invites.map((inv) => (
              <div
                key={inv.id}
                className="flex flex-col sm:flex-row sm:items-center gap-3 px-4 py-3 rounded-xl bg-dark-800 border border-white/5"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">
                    {inv.full_name}
                  </p>
                  <p className="text-xs text-white/40 truncate">{inv.email}</p>
                  <p className="text-xs text-white/30 mt-1">
                    {roleLabel(inv.role)} · expires{" "}
                    {new Date(inv.expires_at).toLocaleString()}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => copyInviteUrl(inv)}
                    className="p-1.5 rounded-lg text-white/30 hover:text-brand-400 hover:bg-brand-400/10"
                    title="Copy invite link"
                  >
                    {copiedId === inv.id ? <Check size={16} /> : <Copy size={16} />}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleResend(inv)}
                    className="p-1.5 rounded-lg text-white/30 hover:text-brand-400 hover:bg-brand-400/10"
                    title="Resend email"
                  >
                    <Mail size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setRevokeTarget(inv)}
                    className="p-1.5 rounded-lg text-white/30 hover:text-red-400 hover:bg-red-400/10"
                    title="Revoke"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
            <Pagination
              total={totalInvites}
              limit={PAGE_SIZE}
              offset={inviteOffset}
              onPageChange={(next) => load(userOffset, next)}
            />
          </div>
        )}
      </section>

      {/* Invite modal */}
      {showInvite && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/60"
            onClick={() => setShowInvite(false)}
          />
          <div className="relative w-full max-w-md card space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">Invite user</h3>
              <button
                type="button"
                onClick={() => setShowInvite(false)}
                className="text-white/40 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleInvite} className="space-y-4">
              <div>
                <label className="label">Full name</label>
                <input
                  className="input"
                  value={form.full_name}
                  onChange={(e) => setField("full_name", e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="label">Email</label>
                <input
                  type="email"
                  className="input"
                  value={form.email}
                  onChange={(e) => setField("email", e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="label">Role</label>
                <select
                  className="input"
                  value={form.role}
                  onChange={(e) => setField("role", e.target.value as Role)}
                >
                  {allowedRoles.map((r) => (
                    <option key={r} value={r}>
                      {roleLabel(r)}
                    </option>
                  ))}
                </select>
              </div>
              {form.role === "club_manager" && (
                <div>
                  <label className="label">Clubs</label>
                  <div className="max-h-40 overflow-y-auto space-y-1.5 rounded-xl border border-white/10 p-2">
                    {clubOptions.map((c) => (
                      <label
                        key={c.id}
                        className="flex items-center gap-2 text-sm text-white/70 px-2 py-1.5 rounded-lg hover:bg-white/5 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={form.club_ids.includes(c.id)}
                          onChange={() => toggleClub(c.id)}
                        />
                        {c.name}
                      </label>
                    ))}
                  </div>
                </div>
              )}
              <button
                type="submit"
                disabled={saving}
                className="btn-primary w-full justify-center py-3"
              >
                {saving ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  "Send invite"
                )}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Edit user modal */}
      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/60"
            onClick={() => setEditingUser(null)}
          />
          <div className="relative w-full max-w-md card space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">Edit account</h3>
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="text-white/40 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>
            <div>
              <label className="label">Full name</label>
              <input
                className="input"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
              />
            </div>
            {editingUser.role === "club_manager" && (
              <div>
                <label className="label">Clubs</label>
                <div className="max-h-40 overflow-y-auto space-y-1.5 rounded-xl border border-white/10 p-2">
                  {clubOptions.map((c) => (
                    <label
                      key={c.id}
                      className="flex items-center gap-2 text-sm text-white/70 px-2 py-1.5 rounded-lg hover:bg-white/5 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={editClubs.includes(c.id)}
                        onChange={() =>
                          setEditClubs((prev) =>
                            prev.includes(c.id)
                              ? prev.filter((id) => id !== c.id)
                              : [...prev, c.id]
                          )
                        }
                      />
                      {c.name}
                    </label>
                  ))}
                </div>
              </div>
            )}
            <button
              type="button"
              onClick={handleSaveUser}
              disabled={saving}
              className="btn-primary w-full justify-center py-3"
            >
              {saving ? <Loader2 size={16} className="animate-spin" /> : "Save"}
            </button>
          </div>
        </div>
      )}

      {revokeTarget && (
        <ConfirmModal
          title="Revoke invite"
          message={`Revoke the pending invite for ${revokeTarget.email}?`}
          confirmLabel="Revoke"
          onConfirm={handleRevoke}
          onCancel={() => setRevokeTarget(null)}
        />
      )}
      {deactivateTarget && (
        <ConfirmModal
          title={deactivateTarget.is_active ? "Deactivate account" : "Reactivate account"}
          message={
            deactivateTarget.is_active
              ? `Deactivate ${deactivateTarget.full_name}? They will no longer be able to sign in.`
              : `Reactivate ${deactivateTarget.full_name}?`
          }
          confirmLabel={deactivateTarget.is_active ? "Deactivate" : "Reactivate"}
          onConfirm={handleDeactivate}
          onCancel={() => setDeactivateTarget(null)}
        />
      )}
    </div>
  );
}
