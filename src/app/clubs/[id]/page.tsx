import { clubs as clubsApi, emptyPage, offsetFromPage, PAGE_SIZE } from "@/lib/api";
import { notFound } from "next/navigation";
import ClubDetailView from "@/components/clubs/ClubDetailView";
import JsonLd from "@/components/seo/JsonLd";
import type { Paginated, Player } from "@/types";
import type { Metadata } from "next";
import {
  breadcrumbJsonLd,
  pageMeta,
  sportsTeamJsonLd,
} from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: { id: string };
}): Promise<Metadata> {
  const club = await clubsApi.get(params.id).catch(() => null);
  if (!club) return { title: "Club" };
  return pageMeta({
    title: club.name,
    description:
      club.description ||
      `${club.name} club profile, squad, and home ground at Crimax Sports in Kaduna.`,
    path: `/clubs/${params.id}`,
    images: [club.logo_url],
  });
}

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
      <JsonLd data={sportsTeamJsonLd(club)} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Clubs", path: "/clubs" },
          { name: club.name, path: `/clubs/${params.id}` },
        ])}
      />
      <ClubDetailView
        club={club}
        squad={squad}
        basePath={`/clubs/${params.id}`}
      />
    </div>
  );
}
