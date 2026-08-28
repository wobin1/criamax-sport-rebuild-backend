import { MapPin, Calendar, Users, Shield } from "lucide-react";
import type { Club, Paginated, Player } from "@/types";
import ClubSquadSection from "@/components/players/ClubSquadSection";
import Pagination from "@/components/ui/Pagination";
import { PageEnter } from "@/components/ui/ScrollReveal";

interface Props {
  club: Club;
  squad: Paginated<Player>;
  /** Pagination / list base path, e.g. `/clubs/id` or `/admin/clubs/id` */
  basePath: string;
  /** Override squad drawer profile base path (defaults to public `/players`) */
  playerBasePath?: string;
}

export default function ClubDetailView({ club, squad, basePath, playerBasePath }: Props) {
  return (
    <PageEnter className="max-w-4xl mx-auto px-0 sm:px-0 py-2">
      <div className="card mb-8">
        <div className="flex items-start gap-6">
          <div className="w-20 h-20 rounded-2xl bg-dark-600 border border-white/10 flex items-center justify-center overflow-hidden flex-shrink-0">
            {club.logo_url ? (
              <img
                src={club.logo_url}
                alt={club.name}
                className="w-full h-full object-contain"
              />
            ) : (
              <span className="text-xl font-bold text-white/30">
                {(club.short_name ?? club.name).slice(0, 3).toUpperCase()}
              </span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold text-white">{club.name}</h1>
              {club.short_name && (
                <span className="badge bg-brand-600/20 text-brand-400">{club.short_name}</span>
              )}
              {!club.is_active && (
                <span className="badge bg-white/5 text-white/35">Inactive</span>
              )}
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-xl bg-dark-600/50 border border-white/5 px-3.5 py-3">
                <p className="text-[10px] font-bold uppercase tracking-widest text-white/30 mb-1">
                  Home ground
                </p>
                <p className="text-sm text-white/70 flex items-center gap-1.5">
                  <MapPin size={13} className="text-brand-400 flex-shrink-0" />
                  {club.home_ground || "—"}
                </p>
              </div>
              <div className="rounded-xl bg-dark-600/50 border border-white/5 px-3.5 py-3">
                <p className="text-[10px] font-bold uppercase tracking-widest text-white/30 mb-1">
                  Founded
                </p>
                <p className="text-sm text-white/70 flex items-center gap-1.5">
                  <Calendar size={13} className="text-brand-400 flex-shrink-0" />
                  {club.founded_year ? `Est. ${club.founded_year}` : "—"}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-5 pt-5 border-t border-white/5">
          <p className="text-[10px] font-bold uppercase tracking-widest text-white/30 mb-2 flex items-center gap-1.5">
            <Shield size={11} /> About
          </p>
          <p className="text-sm text-white/55 leading-relaxed whitespace-pre-wrap">
            {club.description?.trim() || "No description added yet."}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 mb-6">
        <Users size={18} className="text-brand-400" />
        <h2 className="text-lg font-bold text-white">Squad</h2>
        <span className="badge bg-brand-600/20 text-brand-400">{squad.total} players</span>
      </div>

      <ClubSquadSection squad={squad.items} playerBasePath={playerBasePath} />
      <Pagination
        total={squad.total}
        limit={squad.limit}
        offset={squad.offset}
        basePath={basePath}
      />
    </PageEnter>
  );
}
