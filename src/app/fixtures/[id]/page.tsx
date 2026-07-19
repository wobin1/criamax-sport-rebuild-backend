import { fixtures as fixturesApi } from "@/lib/api";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import FixtureDetailView from "@/components/fixtures/FixtureDetailView";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: { id: string };
}): Promise<Metadata> {
  const fixture = await fixturesApi.get(params.id).catch(() => null);
  if (!fixture) return { title: "Fixture" };
  return {
    title: `${fixture.home_club.short_name ?? fixture.home_club.name} vs ${fixture.away_club.short_name ?? fixture.away_club.name}`,
  };
}

export default async function FixtureDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const fixture = await fixturesApi.get(params.id).catch(() => null);
  if (!fixture) notFound();

  const lineups = await fixturesApi.getLineups(params.id).catch(() => ({
    fixture_id: params.id,
    home: null,
    away: null,
  }));

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <FixtureDetailView fixture={fixture} lineups={lineups} />
    </div>
  );
}
