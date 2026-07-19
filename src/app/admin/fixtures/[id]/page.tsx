import { fixtures as fixturesApi } from "@/lib/api";
import { notFound } from "next/navigation";
import AdminDetailChrome from "@/components/admin/AdminDetailChrome";
import FixtureDetailView from "@/components/fixtures/FixtureDetailView";

export const dynamic = "force-dynamic";

export default async function AdminFixtureDetailPage({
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

  const home = fixture.home_club.short_name ?? fixture.home_club.name;
  const away = fixture.away_club.short_name ?? fixture.away_club.name;

  return (
    <AdminDetailChrome
      backHref="/admin/fixtures"
      backLabel="Fixtures"
      title={`${home} vs ${away}`}
      actions={[
        { label: "Live entry", href: `/admin/live-entry/${fixture.id}`, variant: "primary" },
        { label: "Lineups", href: `/admin/lineups/${fixture.id}` },
      ]}
    >
      <FixtureDetailView
        fixture={fixture}
        lineups={lineups}
        showBackLink={false}
      />
    </AdminDetailChrome>
  );
}
