import { players as playersApi } from "@/lib/api";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import PlayerProfileView from "@/components/players/PlayerProfileView";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const profile = await playersApi.getProfile(params.id).catch(() => null);
  if (!profile) return {};
  return {
    title: profile.full_name,
    description: `${profile.full_name} — ${profile.position ?? "Player"} at ${profile.club_name ?? "Crimax Sports"}`,
    openGraph: { images: profile.photo_url ? [profile.photo_url] : [] },
  };
}

export default async function PlayerPage({ params }: { params: { id: string } }) {
  const profile = await playersApi.getProfile(params.id).catch(() => null);
  if (!profile) notFound();
  return <PlayerProfileView profile={profile} />;
}
