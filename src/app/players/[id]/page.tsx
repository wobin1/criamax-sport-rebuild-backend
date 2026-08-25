import { players as playersApi } from "@/lib/api";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import PlayerProfileView from "@/components/players/PlayerProfileView";
import JsonLd from "@/components/seo/JsonLd";
import { breadcrumbJsonLd, pageMeta, playerJsonLd } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const profile = await playersApi.getProfile(params.id).catch(() => null);
  if (!profile) return { title: "Player" };
  return pageMeta({
    title: profile.full_name,
    description: `${profile.full_name} — ${profile.position ?? "Player"} at ${profile.club_name ?? "Crimax Sports"}. Kaduna grassroots football.`,
    path: `/players/${params.id}`,
    images: [profile.photo_url],
  });
}

export default async function PlayerPage({ params }: { params: { id: string } }) {
  const profile = await playersApi.getProfile(params.id).catch(() => null);
  if (!profile) notFound();
  return (
    <>
      <JsonLd data={playerJsonLd(profile)} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          ...(profile.club_id && profile.club_name
            ? [{ name: profile.club_name, path: `/clubs/${profile.club_id}` }]
            : [{ name: "Clubs", path: "/clubs" }]),
          { name: profile.full_name, path: `/players/${params.id}` },
        ])}
      />
      <PlayerProfileView profile={profile} />
    </>
  );
}
