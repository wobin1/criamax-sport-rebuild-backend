"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { auth, fixtures as fixturesApi, PAGE_SIZE } from "@/lib/api";
import type { Fixture, User } from "@/types";
import { formatDate, formatTime } from "@/lib/utils";
import EmptyState from "@/components/ui/EmptyState";
import Pagination from "@/components/ui/Pagination";
import { LayoutGrid, ChevronRight } from "lucide-react";

export default function AdminLineupsPage() {
  const [user, setUser] = useState<User | null>(null);
  const [fixtureList, setFixtureList] = useState<Fixture[]>([]);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async (pageOffset = 0) => {
    setLoading(true);
    try {
      const me = user ?? (await auth.me());
      setUser(me);
      const clubId = me.role === "club_manager" ? me.club_ids?.[0] : undefined;
      const list = await fixturesApi.list(
        { status: "scheduled", club_id: clubId },
        { limit: PAGE_SIZE, offset: pageOffset }
      );
      setFixtureList(list.items);
      setTotal(list.total);
      setOffset(list.offset);
    } catch {
      setFixtureList([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    load(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const managedClubs = useMemo(() => new Set(user?.club_ids ?? []), [user]);

  function clubLabel(f: Fixture) {
    if (user?.role !== "club_manager") return null;
    if (managedClubs.has(f.home_club.id)) return "Home";
    if (managedClubs.has(f.away_club.id)) return "Away";
    return null;
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">Lineups</h1>
        <p className="mt-1 text-sm text-white/40">
          Set your formation and starting XI for upcoming fixtures.
        </p>
      </div>

      {loading ? (
        <div className="flex h-40 items-center justify-center">
          <div className="h-7 w-7 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
        </div>
      ) : fixtureList.length === 0 ? (
        <EmptyState
          icon={LayoutGrid}
          title="No Upcoming Fixtures"
          message="When your club has scheduled matches, you can set formations here."
          size="sm"
        />
      ) : (
        <>
          <div className="card overflow-hidden p-0">
            {fixtureList.map((f, i) => {
              const side = clubLabel(f);
              return (
                <Link
                  key={f.id}
                  href={`/admin/lineups/${f.id}`}
                  className={`flex items-center gap-4 px-5 py-4 transition-colors hover:bg-white/[0.03] ${
                    i < fixtureList.length - 1 ? "border-b border-white/5" : ""
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-white">
                      {f.home_club.short_name ?? f.home_club.name}
                      <span className="mx-2 text-white/25">vs</span>
                      {f.away_club.short_name ?? f.away_club.name}
                    </p>
                    <p className="mt-0.5 text-xs text-white/35">
                      {formatDate(f.match_date, "dd MMM yyyy")}
                      {f.match_time ? ` · ${formatTime(f.match_time)}` : ""}
                      {f.round ? ` · ${f.round}` : ""}
                      {side ? ` · You: ${side}` : ""}
                    </p>
                  </div>
                  <span className="hidden text-xs text-brand-400 sm:inline">Set lineup</span>
                  <ChevronRight size={16} className="text-white/25" />
                </Link>
              );
            })}
          </div>
          <Pagination
            total={total}
            limit={PAGE_SIZE}
            offset={offset}
            onPageChange={(next) => load(next)}
          />
        </>
      )}
    </div>
  );
}
