import { fixtures as fixturesApi } from "@/lib/api";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import FixtureDetailView from "@/components/fixtures/FixtureDetailView";
import JsonLd from "@/components/seo/JsonLd";
import {
  breadcrumbJsonLd,
  fixtureDescription,
  fixtureHeading,
  pageMeta,
  sportsEventJsonLd,
} from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: { id: string };
}): Promise<Metadata> {
  const fixture = await fixturesApi.get(params.id).catch(() => null);
  if (!fixture) return { title: "Fixture" };
  return pageMeta({
    title: fixtureHeading(fixture),
    description: fixtureDescription(fixture),
    path: `/fixtures/${params.id}`,
  });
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
      <JsonLd data={sportsEventJsonLd(fixture)} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Fixtures", path: "/fixtures" },
          { name: fixtureHeading(fixture), path: `/fixtures/${params.id}` },
        ])}
      />
      <FixtureDetailView fixture={fixture} lineups={lineups} />
    </div>
  );
}
