import { fixtures as fixturesApi, emptyPage, offsetFromPage, PAGE_SIZE } from "@/lib/api";
import FixtureCard from "@/components/public/FixtureCard";
import { Radio } from "lucide-react";
import EmptyState from "@/components/ui/EmptyState";
import Pagination from "@/components/ui/Pagination";

export const metadata = { title: "Live Scores" };
export const dynamic = "force-dynamic";

export default async function LivePage({
  searchParams,
}: {
  searchParams: { page?: string };
}) {
  const page = Math.max(1, Number(searchParams.page) || 1);
  const offset = offsetFromPage(page);
  const result = await fixturesApi
    .live({ limit: PAGE_SIZE, offset })
    .catch(() => emptyPage());

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-fade-in">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 rounded-xl bg-green-500/20 flex items-center justify-center">
          <Radio size={20} className="text-green-400" />
        </div>
        <div>
          <h1 className="section-title">Live Scores</h1>
          <p className="text-sm text-white/40 mt-0.5">Real-time match updates</p>
        </div>
        {result.total > 0 && (
          <div className="ml-auto flex items-center gap-2 px-3 py-1.5 rounded-full bg-green-500/10 border border-green-500/20">
            <span className="live-dot" />
            <span className="text-xs font-semibold text-green-400">
              {result.total} match{result.total > 1 ? "es" : ""} live
            </span>
          </div>
        )}
      </div>

      {result.items.length === 0 ? (
        <EmptyState
          icon={Radio}
          title="No Matches Live Right Now"
          message="There are no live matches at this moment. Scores update here in real time once a match kicks off — check back on matchday."
          action={{ label: "View Upcoming Fixtures", href: "/fixtures" }}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {result.items.map((f) => (
              <FixtureCard key={f.id} fixture={f} />
            ))}
          </div>
          <Pagination
            total={result.total}
            limit={result.limit}
            offset={result.offset}
            basePath="/live"
          />
        </>
      )}
    </div>
  );
}
