import { clubs as clubsApi, emptyPage, offsetFromPage, PAGE_SIZE } from "@/lib/api";
import { notFound } from "next/navigation";
import AdminDetailChrome from "@/components/admin/AdminDetailChrome";
import ClubDetailView from "@/components/clubs/ClubDetailView";

export const dynamic = "force-dynamic";

export default async function AdminClubDetailPage({
  params,
  searchParams,
}: {
  params: { id: string };
  searchParams: { page?: string };
}) {
  const club = await clubsApi.get(params.id).catch(() => null);
  if (!club) notFound();

  const page = Math.max(1, Number(searchParams.page) || 1);
  const offset = offsetFromPage(page);
  const squad = await clubsApi
    .squad(params.id, { limit: PAGE_SIZE, offset })
    .catch(() => emptyPage());

  return (
    <AdminDetailChrome
      backHref="/admin/clubs"
      backLabel="Clubs"
      title={club.name}
      actions={[{ label: "Edit club", href: `/admin/clubs?edit=${club.id}`, variant: "primary" }]}
    >
      <ClubDetailView
        club={club}
        squad={squad}
        basePath={`/admin/clubs/${params.id}`}
        playerBasePath="/admin/players"
      />
    </AdminDetailChrome>
  );
}
