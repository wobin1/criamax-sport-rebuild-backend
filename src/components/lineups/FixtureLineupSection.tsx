"use client";

import { useState } from "react";
import type { FixtureLineups, Lineup } from "@/types";
import FormationPitch from "./FormationPitch";
import FormationPreviewDrawer from "./FormationPreviewDrawer";
import { Eye } from "lucide-react";

interface Props {
  lineups: FixtureLineups;
}

export default function FixtureLineupSection({ lineups }: Props) {
  const [preview, setPreview] = useState<Lineup | null>(null);

  if (!lineups.home && !lineups.away) {
    return (
      <div className="card py-12 text-center text-sm text-white/35">
        Lineups have not been announced yet.
      </div>
    );
  }

  return (
    <>
      <FormationPreviewDrawer
        open={!!preview}
        onClose={() => setPreview(null)}
        lineup={preview}
        title="Matchday formation"
      />

      <div className="mb-4">
        <h2 className="section-title text-xl">Lineups</h2>
        <p className="mt-1 text-sm text-white/35">Starting elevens and formations</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {[lineups.home, lineups.away].map((lineup, idx) =>
          lineup ? (
            <div key={lineup.club_id} className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="font-semibold text-white">{lineup.club_name}</p>
                  <p className="text-sm text-brand-400">{lineup.formation}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setPreview(lineup)}
                  className="btn-secondary !px-3 !py-2 text-xs"
                >
                  <Eye size={13} /> Preview
                </button>
              </div>
              <FormationPitch
                formation={lineup.formation}
                players={lineup.players}
                animate
                compact
              />
            </div>
          ) : (
            <div
              key={`pending-${idx}`}
              className="flex min-h-[280px] items-center justify-center rounded-2xl border border-dashed border-white/10 text-sm text-white/25"
            >
              Lineup pending
            </div>
          )
        )}
      </div>
    </>
  );
}
