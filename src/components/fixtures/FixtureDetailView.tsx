import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, MapPin } from "lucide-react";
import FixtureLineupSection from "@/components/lineups/FixtureLineupSection";
import MatchClock from "@/components/public/MatchClock";
import { fixtureHeading } from "@/lib/seo";
import { formatDate, formatTime, getStatusColor, cn } from "@/lib/utils";
import type { Fixture, FixtureLineups } from "@/types";
import { PageEnter } from "@/components/ui/ScrollReveal";

interface Props {
  fixture: Fixture;
  lineups: FixtureLineups;
  backHref?: string;
  backLabel?: string;
  showBackLink?: boolean;
}

export default function FixtureDetailView({
  fixture,
  lineups,
  backHref = "/fixtures",
  backLabel = "Fixtures",
  showBackLink = true,
}: Props) {
  const isLive = fixture.status === "live";
  const isDone = fixture.status === "completed";

  return (
    <PageEnter className="mx-auto max-w-5xl px-0 py-2 sm:px-0">
      {showBackLink && (
        <Link
          href={backHref}
          className="mb-8 inline-flex items-center gap-1.5 text-sm text-white/35 hover:text-white/70"
        >
          <ArrowLeft size={13} /> {backLabel}
        </Link>
      )}

      <h1 className="sr-only">{fixtureHeading(fixture)}</h1>

      <div className="card mb-10">
        <div className="mb-6 flex items-center justify-between">
          <span className="text-xs font-medium text-white/30">{fixture.round}</span>
          <span className={cn("badge text-xs font-semibold", getStatusColor(fixture.status))}>
            {isLive && <span className="live-dot" />}
            {fixture.status.charAt(0).toUpperCase() + fixture.status.slice(1)}
          </span>
        </div>

        <div className="flex items-center justify-between gap-4">
          <ClubBlock club={fixture.home_club} align="right" />
          <div className="flex min-w-[88px] flex-col items-center gap-1">
            {isDone || isLive ? (
              <div className="flex items-center gap-2">
                <span className={cn("text-3xl font-bold tabular-nums", isLive && "text-green-400")}>
                  {fixture.home_score}
                </span>
                <span className="text-lg text-white/20">-</span>
                <span className={cn("text-3xl font-bold tabular-nums", isLive && "text-green-400")}>
                  {fixture.away_score}
                </span>
              </div>
            ) : (
              <span className="text-lg font-semibold text-white/40">
                {formatTime(fixture.match_time)}
              </span>
            )}
            {isLive || (isDone && fixture.period === "full_time") ? (
              <MatchClock
                fixture={fixture}
                className="text-xs font-semibold text-white/50"
                fallback={isLive ? "LIVE" : "FT"}
              />
            ) : (
              <span className="text-xs text-white/30">
                {formatDate(fixture.match_date, "dd MMM yyyy")}
              </span>
            )}
          </div>
          <ClubBlock club={fixture.away_club} align="left" />
        </div>

        {fixture.venue && (
          <div className="mt-6 flex items-center justify-center gap-1.5 border-t border-white/5 pt-4">
            <MapPin size={12} className="text-white/25" />
            <span className="text-xs text-white/30">{fixture.venue}</span>
          </div>
        )}
      </div>

      <FixtureLineupSection lineups={lineups} />
    </PageEnter>
  );
}

function ClubBlock({
  club,
  align,
}: {
  club: { id: string; name: string; short_name: string | null; logo_url: string | null };
  align: "left" | "right";
}) {
  return (
    <div
      className={cn(
        "flex flex-1 flex-col items-center gap-2",
        align === "right" ? "items-end" : "items-start"
      )}
    >
      <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-dark-600">
        {club.logo_url ? (
          <Image src={club.logo_url} alt={club.name} width={56} height={56} className="object-contain" />
        ) : (
          <span className="text-sm font-bold text-white/40">
            {(club.short_name ?? club.name).slice(0, 3).toUpperCase()}
          </span>
        )}
      </div>
      <span className="text-center text-sm font-semibold text-white/80">
        {club.short_name ?? club.name}
      </span>
    </div>
  );
}
