import { fixtures as fixturesApi, tournaments, emptyPage, offsetFromPage, PAGE_SIZE } from "@/lib/api";
import FixtureCard from "@/components/public/FixtureCard";
import type { Fixture } from "@/types";
import { Calendar } from "lucide-react";
import EmptyState from "@/components/ui/EmptyState";
import Pagination from "@/components/ui/Pagination";

export const metadata = { title: "Fixtures" };
export const dynamic = "force-dynamic";

function groupByRound(fixtures: Fixture[]): Record<string, Fixture[]> {
  return fixtures.reduce(
    (acc, f) => {
      const key = f.round ?? f.match_date;
      if (!acc[key]) acc[key] = [];
      acc[key].push(f);
      return acc;
    },
    {} as Record<string, Fixture[]>
  );
}

export default async function FixturesPage({
  searchParams,
}: {
  searchParams: { page?: string };
}) {
  const page = Math.max(1, Number(searchParams.page) || 1);
  const offset = offsetFromPage(page);
  let tournamentName = "";
  let result = emptyPage<Fixture>();

  try {
    const current = await tournaments.current();
    tournamentName = current.name;
    result = await fixturesApi.list(
      { tournament_id: current.id, status: "scheduled" },
      { limit: PAGE_SIZE, offset }
    );
  } catch {
    result = await fixturesApi
      .list({ status: "scheduled" }, { limit: PAGE_SIZE, offset })
      .catch(() => emptyPage());
  }

  const grouped = groupByRound(result.items);
  const rounds = Object.keys(grouped);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-fade-in">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 rounded-xl bg-brand-600/20 flex items-center justify-center">
          <Calendar size={20} className="text-brand-400" />
        </div>
        <div>
          <h1 className="section-title">Fixtures</h1>
          {tournamentName && (
            <p className="text-sm text-white/40 mt-0.5">{tournamentName}</p>
          )}
        </div>
      </div>

      {rounds.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No Fixtures Scheduled Yet"
          message="The matchday calendar is being finalised. Check back soon to see when your club is playing."
          action={{ label: "See Results", href: "/results" }}
        />
      ) : (
        <>
          <div className="space-y-10">
            {rounds.map((round) => (
              <div key={round}>
                <h2 className="text-xs font-semibold uppercase tracking-widest text-white/40 mb-4">
                  {round}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {grouped[round].map((f) => (
                    <FixtureCard key={f.id} fixture={f} />
                  ))}
                </div>
              </div>
            ))}
          </div>
          <Pagination
            total={result.total}
            limit={result.limit}
            offset={result.offset}
            basePath="/fixtures"
          />
        </>
      )}
    </div>
  );
}
