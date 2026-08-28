import Image from "next/image";
import Link from "next/link";
import MatchClock from "@/components/public/MatchClock";
import { cn, formatDate, formatTime, formatScorerMinute, getStatusColor } from "@/lib/utils";
import type { Fixture, GoalScorer } from "@/types";
import { MapPin } from "lucide-react";

interface Props {
  fixture: Fixture;
}

export default function FixtureCard({ fixture }: Props) {
  const isLive = fixture.status === "live";
  const isDone = fixture.status === "completed";
  const showScore = isDone || isLive;
  const homeScorers = fixture.goal_scorers?.home ?? [];
  const awayScorers = fixture.goal_scorers?.away ?? [];

  return (
    <Link
      href={isLive ? `/live/${fixture.id}` : `/fixtures/${fixture.id}`}
      className={cn(
        "block card hover:border-brand-500/30 hover:bg-dark-600 hover:-translate-y-1 hover:shadow-lg hover:shadow-brand-600/5 group",
        isLive && "border-green-500/20"
      )}
    >
      <div className="flex items-center justify-between mb-4">
        <span className="text-xs text-white/30 font-medium">{fixture.round}</span>
        <span className={cn("badge text-xs font-semibold", getStatusColor(fixture.status))}>
          {isLive && <span className="live-dot" />}
          {fixture.status.charAt(0).toUpperCase() + fixture.status.slice(1)}
        </span>
      </div>

      <div className="flex items-center justify-between gap-4">
        <ClubDisplay club={fixture.home_club} align="right" />

        <div className="flex flex-col items-center gap-1 min-w-[88px]">
          {showScore ? (
            <div
              className={cn(
                "flex items-center gap-2 transition-transform duration-300",
                isLive && "group-hover:scale-[1.02]"
              )}
            >
              <span className={cn("text-2xl font-bold tabular-nums", isLive && "text-green-400")}>
                {fixture.home_score}
              </span>
              <span className="text-white/20 text-lg">-</span>
              <span className={cn("text-2xl font-bold tabular-nums", isLive && "text-green-400")}>
                {fixture.away_score}
              </span>
            </div>
          ) : (
            <span className="text-base font-semibold text-white/40">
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
              {formatDate(fixture.match_date, "dd MMM")}
            </span>
          )}
        </div>

        <ClubDisplay club={fixture.away_club} align="left" />
      </div>

      {(homeScorers.length > 0 || awayScorers.length > 0) && showScore && (
        <div className="mt-3 grid grid-cols-2 gap-3 text-[11px] leading-relaxed">
          <ScorerList scorers={homeScorers} align="right" />
          <ScorerList scorers={awayScorers} align="left" />
        </div>
      )}

      {fixture.venue && (
        <div className="flex items-center justify-center gap-1.5 mt-4 pt-4 border-t border-white/5">
          <MapPin size={11} className="text-white/25" />
          <span className="text-xs text-white/30">{fixture.venue}</span>
        </div>
      )}
    </Link>
  );
}

function ScorerList({
  scorers,
  align,
}: {
  scorers: GoalScorer[];
  align: "left" | "right";
}) {
  if (scorers.length === 0) {
    return <div />;
  }
  return (
    <ul className={cn("space-y-0.5 text-white/40", align === "right" ? "text-right" : "text-left")}>
      {scorers.map((s, i) => (
        <li key={`${s.minute}-${s.player_name}-${i}`}>
          <span className="text-white/55">
            {s.player_name ?? "Unknown"}
            {s.is_own_goal ? " (OG)" : ""}
          </span>{" "}
          <span className="tabular-nums text-white/30">
            {formatScorerMinute(s.minute, s.extra_time_minute)}
          </span>
        </li>
      ))}
    </ul>
  );
}

function ClubDisplay({
  club,
  align,
}: {
  club: { id: string; name: string; short_name: string | null; logo_url: string | null };
  align: "left" | "right";
}) {
  return (
    <div className={cn("flex flex-col items-center gap-2 flex-1", align === "right" ? "items-end" : "items-start")}>
      <div className="w-10 h-10 rounded-xl bg-dark-600 border border-white/10 flex items-center justify-center overflow-hidden">
        {club.logo_url ? (
          <Image src={club.logo_url} alt={club.name} width={40} height={40} className="object-contain" />
        ) : (
          <span className="text-xs font-bold text-white/40">
            {(club.short_name ?? club.name).slice(0, 3).toUpperCase()}
          </span>
        )}
      </div>
      <span className="text-xs font-medium text-white/70 text-center leading-tight">
        {club.short_name ?? club.name}
      </span>
    </div>
  );
}
