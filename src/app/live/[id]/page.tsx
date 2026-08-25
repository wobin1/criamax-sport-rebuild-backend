import { notFound } from "next/navigation";
import type { Metadata } from "next";
import LiveMatchClient from "@/components/public/LiveMatchClient";
import JsonLd from "@/components/seo/JsonLd";
import { fixtures as fixturesApi } from "@/lib/api";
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
  if (!fixture) return { title: "Live Match" };
  return pageMeta({
    title: `Live: ${fixtureHeading(fixture)}`,
    description: fixtureDescription(fixture),
    path: `/live/${params.id}`,
  });
}

export default async function LiveMatchPage({
  params,
}: {
  params: { id: string };
}) {
  const fixture = await fixturesApi.get(params.id).catch(() => null);
  if (!fixture) notFound();

  return (
    <>
      <JsonLd data={sportsEventJsonLd(fixture, `/live/${params.id}`)} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Live Scores", path: "/live" },
          { name: fixtureHeading(fixture), path: `/live/${params.id}` },
        ])}
      />
      <LiveMatchClient fixtureId={params.id} initialFixture={fixture} />
    </>
  );
}
