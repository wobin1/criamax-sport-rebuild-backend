"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { fixtures as fixturesApi, tournaments, PAGE_SIZE } from "@/lib/api";
import type { Fixture, Tournament } from "@/types";
import { Zap, Calendar } from "lucide-react";
import Pagination from "@/components/ui/Pagination";
import { formatDate, formatTime } from "@/lib/utils";

export default function LiveEntryListPage() {
  const [tournament, setTournament] = useState<Tournament | null>(null);
  const [scheduled, setScheduled] = useState<Fixture[]>([]);
  const [live, setLive] = useState<Fixture[]>([]);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async (pageOffset = 0) => {
    setLoading(true);
    try {
      try {
        const t = await tournaments.current();
        setTournament(t);
        const [sch, lv] = await Promise.all([
          fixturesApi.list(
            { tournament_id: t.id, status: "scheduled" },
            { limit: PAGE_SIZE, offset: pageOffset }
          ),
          fixturesApi.live({ limit: DROPDOWN_LIVE }),
        ]);
        setScheduled(sch.items);
        setTotal(sch.total);
        setOffset(sch.offset);
        setLive(lv.items);
      } catch {
        const [sch, lv] = await Promise.allSettled([
          fixturesApi.list({ status: "scheduled" }, { limit: PAGE_SIZE, offset: pageOffset }),
          fixturesApi.live({ limit: DROPDOWN_LIVE }),
        ]);
        if (sch.status === "fulfilled") {
          setScheduled(sch.value.items);
          setTotal(sch.value.total);
          setOffset(sch.value.offset);
        }
        if (lv.status === "fulfilled") setLive(lv.value.items);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(0); }, [load]);

  const all = [...live, ...scheduled];

  return (
    <div className="max-w-2xl space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">Live Score Entry</h1>
        <p className="text-sm text-white/40 mt-1">
          Select a match to enter live scores
          {tournament ? ` · ${tournament.name}` : ""}
        </p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-40">
          <div className="w-7 h-7 rounded-full border-2 border-brand-500 border-t-transparent animate-spin" />
        </div>
      ) : all.length === 0 ? (
        <div className="card text-center py-12">
          <Calendar size={32} className="mx-auto text-white/20 mb-3" />
          <p className="text-white/40 text-sm">No scheduled or live fixtures</p>
        </div>
      ) : (
        <>
          {live.length > 0 && (
            <div className="space-y-2">
              <h2 className="text-xs font-semibold uppercase tracking-widest text-green-400 flex items-center gap-2">
                <Zap size={12} /> Live now
              </h2>
              {live.map((f) => (
                <FixtureLink key={f.id} fixture={f} live />
              ))}
            </div>
          )}
          {scheduled.length > 0 && (
            <div className="space-y-2">
              <h2 className="text-xs font-semibold uppercase tracking-widest text-white/40">
                Scheduled
              </h2>
              {scheduled.map((f) => (
                <FixtureLink key={f.id} fixture={f} />
              ))}
              <Pagination
                total={total}
                limit={PAGE_SIZE}
                offset={offset}
                onPageChange={(next) => load(next)}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
}

const DROPDOWN_LIVE = 50;

function FixtureLink({ fixture: f, live }: { fixture: Fixture; live?: boolean }) {
  return (
    <Link
      href={`/admin/live-entry/${f.id}`}
      className="card flex items-center gap-4 hover:border-brand-500/30 hover:bg-dark-600 transition-all"
    >
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-white truncate">
          {f.home_club.short_name ?? f.home_club.name}
          <span className="mx-2 text-white/25">vs</span>
          {f.away_club.short_name ?? f.away_club.name}
        </p>
        <p className="text-xs text-white/35 mt-0.5">
          {formatDate(f.match_date, "dd MMM yyyy")}
          {f.match_time ? ` · ${formatTime(f.match_time)}` : ""}
          {f.round ? ` · ${f.round}` : ""}
        </p>
      </div>
      {live && (
        <span className="badge bg-green-500/10 text-green-400 border border-green-500/20">
          <span className="live-dot" /> Live
        </span>
      )}
    </Link>
  );
}
