import { clubs as clubsApi, emptyPage, offsetFromPage, PAGE_SIZE } from "@/lib/api";
import { notFound } from "next/navigation";
import ClubDetailView from "@/components/clubs/ClubDetailView";
import type { Paginated, Player } from "@/types";

export const dynamic = "force-dynamic";

export default async function ClubDetailPage({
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
  const squad: Paginated<Player> = await clubsApi
    .squad(params.id, { limit: PAGE_SIZE, offset })
    .catch((): Paginated<Player> => emptyPage<Player>());

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <ClubDetailView
        club={club}
        squad={squad}
        basePath={`/clubs/${params.id}`}
      />
    </div>
  );
}
