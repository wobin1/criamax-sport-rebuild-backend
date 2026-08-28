"use client";

import { useEffect, useState } from "react";
import FixtureCard from "@/components/public/FixtureCard";
import EmptyState from "@/components/ui/EmptyState";
import Pagination from "@/components/ui/Pagination";
import { PageEnter, ScrollItem, ScrollStagger } from "@/components/ui/ScrollReveal";
import { fixtures as fixturesApi, PAGE_SIZE } from "@/lib/api";
import type { Fixture, Paginated } from "@/types";
import { Radio } from "lucide-react";

const LIST_POLL_MS = 10_000;

export default function LiveListClient({
  initial,
  page,
}: {
  initial: Paginated<Fixture>;
  page: number;
}) {
  const [result, setResult] = useState(initial);
  const [lastUpdated, setLastUpdated] = useState(() => new Date());
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    setResult(initial);
    setLastUpdated(new Date());
  }, [initial]);

  useEffect(() => {
    let cancelled = false;
    const timer = setInterval(async () => {
      setRefreshing(true);
      try {
        const next = await fixturesApi.live({
          limit: PAGE_SIZE,
          offset: (page - 1) * PAGE_SIZE,
        });
        if (!cancelled) {
          setResult(next);
          setLastUpdated(new Date());
        }
      } catch {
        // Keep the last good list visible.
      } finally {
        if (!cancelled) setRefreshing(false);
      }
    }, LIST_POLL_MS);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [page]);

  const stale = Date.now() - lastUpdated.getTime() > 20_000;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <PageEnter className="flex items-center gap-3 mb-8 flex-wrap">
        <div className="w-10 h-10 rounded-xl bg-green-500/20 flex items-center justify-center">
          <Radio size={20} className="text-green-400" />
        </div>
        <div>
          <h1 className="section-title">Live Scores</h1>
          <p className="text-sm text-white/40 mt-0.5">
            Real-time match updates
            {refreshing ? " · refreshing" : ""}
            {stale ? " · may be stale" : ""}
          </p>
          <p className="text-[10px] text-white/20 mt-0.5">
            Updated {lastUpdated.toLocaleTimeString("en-GB")}
          </p>
        </div>
        {result.total > 0 && (
          <div className="ml-auto flex items-center gap-2 px-3 py-1.5 rounded-full bg-green-500/10 border border-green-500/20">
            <span className="live-dot" />
            <span className="text-xs font-semibold text-green-400">
              {result.total} match{result.total > 1 ? "es" : ""} live
            </span>
          </div>
        )}
      </PageEnter>

      {result.items.length === 0 ? (
        <EmptyState
          icon={Radio}
          title="No Matches Live Right Now"
          message="There are no live matches at this moment. Scores update here in real time once a match kicks off — check back on matchday."
          action={{ label: "View Upcoming Fixtures", href: "/fixtures" }}
        />
      ) : (
        <>
          <div aria-live="polite">
            <ScrollStagger className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {result.items.map((f) => (
                <ScrollItem key={f.id} className="h-full">
                  <FixtureCard fixture={f} />
                </ScrollItem>
              ))}
            </ScrollStagger>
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
