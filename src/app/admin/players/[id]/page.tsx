import { players as playersApi } from "@/lib/api";
import { notFound } from "next/navigation";
import AdminDetailChrome from "@/components/admin/AdminDetailChrome";
import PlayerProfileView from "@/components/players/PlayerProfileView";

export const dynamic = "force-dynamic";

export default async function AdminPlayerDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const profile = await playersApi.getProfile(params.id).catch(() => null);
  if (!profile) notFound();

  return (
    <AdminDetailChrome
      backHref="/admin/players"
      backLabel="Players"
      title={profile.full_name}
      actions={[
        { label: "Edit player", href: `/admin/players?edit=${profile.id}`, variant: "primary" },
        ...(profile.club_id
          ? [{ label: "View club", href: `/admin/clubs/${profile.club_id}` }]
          : []),
      ]}
    >
      <div className="rounded-2xl border border-white/5 overflow-hidden">
        <PlayerProfileView profile={profile} clubHrefBase="/admin/clubs" />
      </div>
    </AdminDetailChrome>
  );
}
