import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
import type { Standings } from "@/types";

interface Props {
  standings: Standings;
  compact?: boolean;
}

export default function StandingsTable({ standings, compact = false }: Props) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-white/5">
      <table className="w-full">
        <thead>
          <tr className="border-b border-white/5 bg-dark-800">
            <th className="table-header w-10 text-center">#</th>
            <th className="table-header text-left">Club</th>
            <th className="table-header text-center">P</th>
            {!compact && (
              <>
                <th className="table-header text-center">W</th>
                <th className="table-header text-center">D</th>
                <th className="table-header text-center">L</th>
                <th className="table-header text-center">GF</th>
                <th className="table-header text-center">GA</th>
              </>
            )}
            <th className="table-header text-center">GD</th>
            <th className="table-header text-center font-bold text-brand-400">Pts</th>
          </tr>
        </thead>
        <tbody>
          {standings.table.map((row, idx) => (
            <tr
              key={row.club_id}
              className={cn(
                "border-b border-white/5 transition-colors hover:bg-white/3",
                idx < 4 && "border-l-2 border-l-brand-500"
              )}
            >
              <td className="table-cell text-center text-white/40 font-mono text-xs">
                {row.position}
              </td>
              <td className="table-cell">
                <Link
                  href={`/clubs/${row.club_id}`}
                  className="flex items-center gap-2.5 hover:text-brand-400 transition-colors"
                >
                  <div className="w-7 h-7 rounded-lg bg-dark-600 border border-white/10 flex items-center justify-center overflow-hidden flex-shrink-0">
                    {row.club_logo_url ? (
                      <Image
                        src={row.club_logo_url}
                        alt={row.club_name}
                        width={28}
                        height={28}
                        className="object-contain"
                      />
                    ) : (
                      <span className="text-[9px] font-bold text-white/40">
                        {(row.club_short_name ?? row.club_name).slice(0, 3).toUpperCase()}
                      </span>
                    )}
                  </div>
                  <span className="text-sm font-medium text-white">
                    {row.club_short_name ?? row.club_name}
                  </span>
                </Link>
              </td>
              <td className="table-cell text-center text-white/60">{row.played}</td>
              {!compact && (
                <>
                  <td className="table-cell text-center text-white/60">{row.won}</td>
                  <td className="table-cell text-center text-white/60">{row.drawn}</td>
                  <td className="table-cell text-center text-white/60">{row.lost}</td>
                  <td className="table-cell text-center text-white/60">{row.goals_for}</td>
                  <td className="table-cell text-center text-white/60">{row.goals_against}</td>
                </>
              )}
              <td className={cn("table-cell text-center", row.goal_difference > 0 ? "text-green-400" : row.goal_difference < 0 ? "text-red-400" : "text-white/40")}>
                {row.goal_difference > 0 ? `+${row.goal_difference}` : row.goal_difference}
              </td>
              <td className="table-cell text-center font-bold text-white">{row.points}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
