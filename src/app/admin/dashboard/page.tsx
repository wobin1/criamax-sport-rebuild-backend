"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { fixtures as fixturesApi, tournaments, clubs as clubsApi } from "@/lib/api";
import type { Fixture, Tournament, Club } from "@/types";
import { Calendar, Shield, Trophy, Radio, ArrowRight, Zap } from "lucide-react";
import { formatDate, formatTime, getStatusColor, cn } from "@/lib/utils";

export default function DashboardPage() {
  const [currentTournament, setCurrentTournament] = useState<Tournament | null>(null);
  const [liveFixtures, setLiveFixtures] = useState<Fixture[]>([]);
  const [upcoming, setUpcoming] = useState<Fixture[]>([]);
  const [clubCount, setClubCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [t, live, up, clubList] = await Promise.allSettled([
          tournaments.current(),
          fixturesApi.live({ limit: 10 }),
          fixturesApi.list({ status: "scheduled" }, { limit: 5 }),
          clubsApi.list(false, { limit: 1 }),
        ]);
        if (t.status === "fulfilled") setCurrentTournament(t.value);
        if (live.status === "fulfilled") setLiveFixtures(live.value.items);
        if (up.status === "fulfilled") setUpcoming(up.value.items);
        if (clubList.status === "fulfilled") setClubCount(clubList.value.total);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-60">
        <div className="w-8 h-8 rounded-full border-2 border-brand-500 border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        {currentTournament && (
          <p className="text-sm text-white/40 mt-1">
            {currentTournament.name} · {currentTournament.season}
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            icon: Trophy,
            label: "Tournament",
            value: currentTournament?.name ?? "None",
            href: "/admin/tournaments",
          },
          {
            icon: Shield,
            label: "Clubs",
            value: String(clubCount),
            href: "/admin/clubs",
          },
          {
            icon: Radio,
            label: "Live Now",
            value: String(liveFixtures.length),
            href: "/admin/live-entry",
            accent: liveFixtures.length > 0,
          },
          {
            icon: Calendar,
            label: "Upcoming",
            value: String(upcoming.length),
            href: "/admin/fixtures",
          },
        ].map(({ icon: Icon, label, value, href, accent }) => (
          <Link
            key={label}
            href={href}
            className={cn(
              "card hover:border-brand-500/30 hover:bg-dark-600 transition-all group",
              accent && "border-green-500/20 bg-green-500/5"
            )}
          >
            <Icon
              size={20}
              className={cn(
                "mb-3",
                accent ? "text-green-400" : "text-brand-400"
              )}
            />
            <p className="text-2xl font-bold text-white">{value}</p>
            <p className="text-xs text-white/40 mt-1">{label}</p>
          </Link>
        ))}
      </div>

      {liveFixtures.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-4">
            <span className="live-dot" />
            <h2 className="text-sm font-semibold text-green-400 uppercase tracking-widest">
              Live Matches
            </h2>
          </div>
          <div className="space-y-3">
            {liveFixtures.map((f) => (
              <div key={f.id} className="card flex items-center justify-between gap-4 border-green-500/20">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <span className="text-sm font-medium text-white truncate">
                    {f.home_club.short_name ?? f.home_club.name}
                  </span>
                  <span className="text-lg font-bold text-green-400 tabular-nums flex-shrink-0">
                    {f.home_score} – {f.away_score}
                  </span>
                  <span className="text-sm font-medium text-white truncate">
                    {f.away_club.short_name ?? f.away_club.name}
                  </span>
                </div>
                <Link
                  href={`/admin/live-entry/${f.id}`}
                  className="btn-primary text-sm py-2 flex-shrink-0"
                >
                  <Zap size={14} /> Enter
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}

      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-white/70 uppercase tracking-widest">
            Upcoming Fixtures
          </h2>
          <Link
            href="/admin/fixtures"
            className="text-xs text-brand-400 hover:text-brand-300 flex items-center gap-1"
          >
            View all <ArrowRight size={12} />
          </Link>
        </div>
        {upcoming.length === 0 ? (
          <div className="card text-center py-10 text-white/20 text-sm">
            No upcoming fixtures
          </div>
        ) : (
          <div className="card overflow-hidden p-0">
            {upcoming.map((f, i) => (
              <div
                key={f.id}
                className={cn(
                  "flex items-center gap-4 px-5 py-3.5",
                  i < upcoming.length - 1 && "border-b border-white/5"
                )}
              >
                <div className="text-xs text-white/30 font-mono w-20 flex-shrink-0">
                  {formatDate(f.match_date, "dd MMM")} · {formatTime(f.match_time)}
                </div>
                <div className="flex-1 min-w-0 text-sm text-white truncate">
                  {f.home_club.name} vs {f.away_club.name}
                </div>
                <span className="text-xs text-white/30 flex-shrink-0">{f.round}</span>
                <Link
                  href={`/admin/fixtures/${f.id}`}
                  className="text-brand-400 hover:text-brand-300 flex-shrink-0"
                  aria-label="View fixture"
                >
                  <ArrowRight size={14} />
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
