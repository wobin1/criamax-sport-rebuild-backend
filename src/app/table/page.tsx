import {
  standings,
  tournaments,
  errorMessage,
  ApiError,
} from "@/lib/api";
import StandingsTable from "@/components/public/StandingsTable";
import { BarChart3 } from "lucide-react";
import EmptyState from "@/components/ui/EmptyState";
import LoadError from "@/components/ui/LoadError";
import { PageEnter, ScrollReveal } from "@/components/ui/ScrollReveal";
import { PAGE_DESCRIPTIONS, pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "League Table",
  description: PAGE_DESCRIPTIONS.table,
  path: "/table",
});
export const revalidate = 60;

export default async function TablePage() {
  let table = null;
  let tournament = null;
  let loadError: string | null = null;

  try {
    tournament = await tournaments.current();
    table = await standings.get(tournament.id);
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) {
      // No active tournament — show empty state, not an error.
    } else {
      loadError = errorMessage(e, "Could not load the league table right now.");
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <PageEnter className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 rounded-xl bg-brand-600/20 flex items-center justify-center">
          <BarChart3 size={20} className="text-brand-400" />
        </div>
        <div>
          <h1 className="section-title">League Table</h1>
          {tournament && (
            <p className="text-sm text-white/40 mt-0.5">
              {tournament.name} · {tournament.season}
            </p>
          )}
        </div>
      </PageEnter>

      {loadError ? (
        <PageEnter delay={0.08}>
          <LoadError title="Couldn't load standings" message={loadError} />
        </PageEnter>
      ) : table ? (
        <ScrollReveal>
          <StandingsTable standings={table} />
          <div className="mt-4 flex items-center gap-3 text-xs text-white/30">
            <span className="inline-block w-3 h-3 border-l-2 border-l-brand-500 rounded-sm" />
            Top 4 positions
          </div>
        </ScrollReveal>
      ) : (
        <PageEnter delay={0.08}>
          <EmptyState
            icon={BarChart3}
            title="Standings Not Available Yet"
            message="The league table updates automatically after each completed match. Check back once the first matchday has been played."
            action={{ label: "View Fixtures", href: "/fixtures" }}
          />
        </PageEnter>
      )}
    </div>
  );
}
