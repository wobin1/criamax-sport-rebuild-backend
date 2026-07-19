"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useSpring, useTransform, useInView } from "framer-motion";
import { ArrowLeft, User, Shield, ChevronRight } from "lucide-react";
import type { PlayerProfile, PlayerStats } from "@/types";

const POS: Record<string, { label: string; text: string; bg: string; border: string; kit: string }> = {
  goalkeeper: {
    label: "GK",
    text: "text-emerald-400",
    bg: "bg-emerald-400/10",
    border: "border-emerald-400/25",
    kit: "from-emerald-950 via-emerald-900 to-emerald-950",
  },
  defender: {
    label: "DEF",
    text: "text-blue-400",
    bg: "bg-blue-400/10",
    border: "border-blue-400/25",
    kit: "from-blue-950 via-blue-900 to-blue-950",
  },
  midfielder: {
    label: "MID",
    text: "text-amber-400",
    bg: "bg-amber-400/10",
    border: "border-amber-400/25",
    kit: "from-amber-950 via-amber-900 to-amber-950",
  },
  forward: {
    label: "FWD",
    text: "text-rose-400",
    bg: "bg-rose-400/10",
    border: "border-rose-400/25",
    kit: "from-rose-950 via-rose-900 to-rose-950",
  },
};

const FOOT_LABEL: Record<string, string> = {
  left: "Left",
  right: "Right",
  both: "Both",
};

const STATS: {
  key: keyof PlayerStats;
  label: string;
  text: string;
  border: string;
  iconBg: string;
  gradientColor: string;
  icon: React.ReactNode;
}[] = [
  {
    key: "goals",
    label: "Goals",
    text: "text-amber-400",
    border: "border-amber-500/20",
    iconBg: "bg-amber-500/10",
    gradientColor: "rgba(245,158,11,0.07)",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5 text-amber-400" stroke="currentColor" strokeWidth={1.8}>
        <circle cx="12" cy="12" r="10" />
        <path d="M12 2 L14 7 L19 7 L15 10 L17 15 L12 12 L7 15 L9 10 L5 7 L10 7 Z" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    key: "assists",
    label: "Assists",
    text: "text-sky-400",
    border: "border-sky-500/20",
    iconBg: "bg-sky-500/10",
    gradientColor: "rgba(56,189,248,0.07)",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5 text-sky-400" stroke="currentColor" strokeWidth={1.8}>
        <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    key: "yellow_cards",
    label: "Yellows",
    text: "text-yellow-400",
    border: "border-yellow-400/20",
    iconBg: "bg-yellow-400/10",
    gradientColor: "rgba(250,204,21,0.07)",
    icon: <span className="block w-[14px] h-[18px] rounded-[2px] bg-yellow-400 shadow-sm shadow-yellow-400/40" />,
  },
  {
    key: "red_cards",
    label: "Reds",
    text: "text-red-400",
    border: "border-red-500/20",
    iconBg: "bg-red-500/10",
    gradientColor: "rgba(239,68,68,0.07)",
    icon: <span className="block w-[14px] h-[18px] rounded-[2px] bg-red-500 shadow-sm shadow-red-500/40" />,
  },
];

function AnimatedNumber({ value, className }: { value: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const spring = useSpring(0, { stiffness: 55, damping: 14, restDelta: 0.5 });
  const display = useTransform(spring, (v) => String(Math.round(v)));

  useEffect(() => {
    if (inView) spring.set(value);
  }, [inView, spring, value]);

  return (
    <motion.span ref={ref} className={className}>
      {display}
    </motion.span>
  );
}

function surnameOf(fullName: string) {
  const parts = fullName.trim().split(/\s+/);
  return (parts[parts.length - 1] ?? fullName).toUpperCase();
}

export default function PlayerProfileView({
  profile,
  clubHrefBase = "/clubs",
}: {
  profile: PlayerProfile;
  /** Base path for club links, e.g. `/admin/clubs` */
  clubHrefBase?: string;
}) {
  const router = useRouter();
  const pos = POS[profile.position ?? ""] ?? null;
  const kitGradient = pos?.kit ?? "from-dark-800 via-dark-700 to-dark-800";
  const clubHref = profile.club_id ? `${clubHrefBase}/${profile.club_id}` : null;

  const age = (() => {
    if (!profile.date_of_birth) return null;
    const today = new Date();
    const birth = new Date(profile.date_of_birth);
    if (Number.isNaN(birth.getTime()) || birth > today) return null;
    let a = today.getFullYear() - birth.getFullYear();
    if (today < new Date(today.getFullYear(), birth.getMonth(), birth.getDate())) a--;
    return a >= 0 ? a : null;
  })();

  const dobLabel = profile.date_of_birth
    ? new Date(profile.date_of_birth).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "—";

  const vitals = [
    { label: "Age", value: age != null ? String(age) : "—" },
    { label: "Height", value: profile.height_cm != null ? `${profile.height_cm} cm` : "—" },
    {
      label: "Foot",
      value: profile.preferred_foot
        ? FOOT_LABEL[profile.preferred_foot] ?? profile.preferred_foot
        : "—",
    },
    { label: "Nation", value: profile.nationality || "—" },
    { label: "Born", value: dobLabel },
  ];

  const hasStats =
    (profile.career_totals.goals ?? 0) +
      (profile.career_totals.assists ?? 0) +
      (profile.career_totals.yellow_cards ?? 0) +
      (profile.career_totals.red_cards ?? 0) >
      0 ||
    profile.tournament_stats.length > 0;

  const positionLabel = profile.position
    ? profile.position.charAt(0).toUpperCase() + profile.position.slice(1)
    : null;

  const subtitle = [positionLabel, age != null ? `${age} yrs` : null].filter(Boolean).join(" · ") || "Player profile";

  return (
    <div className="min-h-screen bg-dark-900">
      {/* ── MOBILE: photo-first dossier ──────────────────────────── */}
      <section className="lg:hidden relative">
        <div className="relative h-[min(72vh,620px)] min-h-[420px] overflow-hidden bg-dark-800">
          {profile.photo_url ? (
            <img
              src={profile.photo_url}
              alt={profile.full_name}
              className="absolute inset-0 h-full w-full object-cover object-top"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-dark-800">
              <User className="w-28 h-28 text-white/10" />
            </div>
          )}

          {/* Atmosphere + read gradients */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-transparent to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-dark-900 via-dark-900/75 to-transparent" />

          {/* Jersey watermark */}
          {profile.jersey_number != null && (
            <div
              className="absolute right-3 top-14 select-none pointer-events-none leading-none text-white"
              style={{
                fontFamily: "'Bebas Neue', sans-serif",
                fontSize: "clamp(7rem, 42vw, 11rem)",
                opacity: 0.12,
              }}
            >
              {profile.jersey_number}
            </div>
          )}

          <button
            type="button"
            onClick={() => router.back()}
            className="absolute top-4 left-4 z-20 inline-flex items-center gap-1.5 rounded-full bg-black/40 backdrop-blur-md border border-white/10 px-3 py-1.5 text-sm text-white/80"
          >
            <ArrowLeft size={13} /> Back
          </button>

          {profile.jersey_number != null && (
            <div className="absolute top-4 right-4 z-20 flex h-11 min-w-[2.75rem] items-center justify-center rounded-xl border border-white/20 bg-black/45 backdrop-blur-md px-2.5">
              <span
                className="text-2xl leading-none text-white tabular-nums"
                style={{ fontFamily: "'Bebas Neue', sans-serif" }}
              >
                {profile.jersey_number}
              </span>
            </div>
          )}

          <div className="absolute inset-x-0 bottom-0 z-10 px-5 pb-5">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              {pos && (
                <span
                  className={`inline-flex items-center px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-[0.16em] border ${pos.bg} ${pos.text} ${pos.border}`}
                >
                  {pos.label}
                </span>
              )}
              {profile.club_name && (
                <span className="inline-flex items-center gap-1.5 text-xs text-white/70">
                  {profile.club_logo_url ? (
                    <img src={profile.club_logo_url} alt="" className="h-4 w-4 object-contain" />
                  ) : (
                    <Shield size={12} className="text-white/40" />
                  )}
                  {profile.club_name}
                </span>
              )}
            </div>

            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 240, damping: 28 }}
              className="text-[2.35rem] font-black text-white leading-[0.98] tracking-tight drop-shadow-sm"
            >
              {profile.full_name}
            </motion.h1>
            <p className="mt-2 text-sm text-white/55">{subtitle}</p>
          </div>
        </div>

        <div className="border-t border-white/10 bg-dark-900">
          <div className="grid grid-cols-3 divide-x divide-white/[0.06]">
            {vitals.slice(0, 3).map((v, i) => (
              <motion.div
                key={v.label}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.12 + i * 0.04 }}
                className="px-3 py-3.5 text-center"
              >
                <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-white/30 mb-1">
                  {v.label}
                </p>
                <p className="text-sm font-semibold text-white/85 truncate">{v.value}</p>
              </motion.div>
            ))}
          </div>
          <div className="grid grid-cols-2 divide-x divide-white/[0.06] border-t border-white/[0.06]">
            {vitals.slice(3).map((v, i) => (
              <motion.div
                key={v.label}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.24 + i * 0.04 }}
                className="px-3 py-3.5 text-center"
              >
                <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-white/30 mb-1">
                  {v.label}
                </p>
                <p className="text-sm font-semibold text-white/85 truncate">{v.value}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── DESKTOP: broadcast + kit card ─────────────────────────── */}
      <section className="hidden lg:block relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(255,255,255,0.04),_transparent_55%),linear-gradient(160deg,#0a0a0c_0%,#121218_45%,#0d0d12_100%)]" />
        <div
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.45) 1px, transparent 0)",
            backgroundSize: "28px 28px",
          }}
        />
        <div className="absolute -left-24 top-1/3 h-72 w-72 rounded-full bg-brand-600/10 blur-3xl" />
        <div className="absolute -right-16 top-10 h-64 w-64 rounded-full bg-brand-500/15 blur-3xl" />

        <div className="relative z-10 mx-auto max-w-5xl px-8 pt-5">
          <button
            type="button"
            onClick={() => router.back()}
            className="inline-flex items-center gap-1.5 text-sm text-white/40 hover:text-white/75 transition-colors"
          >
            <ArrowLeft size={13} /> Back
          </button>

          <div className="mt-6 grid grid-cols-[1fr_auto_minmax(200px,280px)] gap-10 items-end">
            <div className="min-w-0 pb-8">
              <div className="flex flex-wrap items-center gap-2 mb-4">
                {pos && (
                  <span
                    className={`inline-flex items-center px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-[0.16em] border ${pos.bg} ${pos.text} ${pos.border}`}
                  >
                    {pos.label}
                  </span>
                )}
                {profile.club_name && (
                  <span className="inline-flex items-center gap-1.5 text-xs text-white/45">
                    {profile.club_logo_url ? (
                      <img src={profile.club_logo_url} alt="" className="h-4 w-4 object-contain" />
                    ) : (
                      <Shield size={12} className="text-white/30" />
                    )}
                    {profile.club_name}
                  </span>
                )}
              </div>

              <motion.h1
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: "spring", stiffness: 220, damping: 28 }}
                className="text-[3.5rem] font-black text-white leading-[0.98] tracking-tight"
              >
                {profile.full_name}
              </motion.h1>
              <p className="mt-3 text-sm text-white/40">{subtitle}</p>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: 0.08, type: "spring", stiffness: 240, damping: 24 }}
              className="justify-self-end pb-8"
            >
              <div
                className={`relative w-[168px] aspect-[3/4] rounded-[1.75rem] bg-gradient-to-b ${kitGradient} border border-white/15 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.85)] overflow-hidden`}
              >
                <div className="absolute inset-x-6 top-0 h-4 rounded-b-2xl bg-black/25" />
                <div className="absolute inset-x-0 top-8 flex flex-col items-center px-3">
                  {profile.club_logo_url ? (
                    <img src={profile.club_logo_url} alt="" className="h-8 w-8 object-contain mb-3 opacity-90" />
                  ) : (
                    <Shield size={22} className="mb-3 text-white/35" />
                  )}
                  <p
                    className="text-[11px] font-bold tracking-[0.22em] text-white/70 text-center leading-tight line-clamp-1 px-1"
                    style={{ fontFamily: "'Bebas Neue', sans-serif", letterSpacing: "0.18em" }}
                  >
                    {surnameOf(profile.full_name)}
                  </p>
                  <p
                    className="mt-1 text-white leading-none tabular-nums"
                    style={{
                      fontFamily: "'Bebas Neue', sans-serif",
                      fontSize: profile.jersey_number != null ? "5.5rem" : "2.5rem",
                    }}
                  >
                    {profile.jersey_number ?? "—"}
                  </p>
                </div>
                <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/40 to-transparent" />
                <div className="absolute bottom-3 inset-x-0 text-center text-[9px] font-bold uppercase tracking-[0.2em] text-white/35">
                  Kit
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.12, type: "spring", stiffness: 200, damping: 26 }}
              className="relative justify-self-end w-full max-w-[280px]"
            >
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-t-[2rem] border border-b-0 border-white/10 bg-dark-800">
                {profile.photo_url ? (
                  <img
                    src={profile.photo_url}
                    alt={profile.full_name}
                    className="absolute inset-0 h-full w-full object-cover object-top"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center bg-dark-800">
                    <User className="w-24 h-24 text-white/10" />
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-dark-900 via-dark-900/40 to-transparent" />
              </div>
            </motion.div>
          </div>
        </div>

        <div className="relative z-20 border-t border-white/10 bg-dark-900/90 backdrop-blur-md">
          <div className="mx-auto max-w-5xl px-8">
            <div className="grid grid-cols-5 divide-x divide-white/[0.06]">
              {vitals.map((v, i) => (
                <motion.div
                  key={v.label}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 + i * 0.04 }}
                  className="px-4 py-4"
                >
                  <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-white/30 mb-1">
                    {v.label}
                  </p>
                  <p className="text-sm font-semibold text-white/85 truncate">{v.value}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── BODY ─────────────────────────────────────────────────── */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-20 space-y-10">
        {clubHref && profile.club_name && (
          <Link
            href={clubHref}
            className="card flex items-center gap-4 hover:border-brand-500/30 hover:bg-dark-600 transition-all group"
          >
            <div className="w-12 h-12 rounded-xl bg-dark-600 border border-white/10 flex items-center justify-center overflow-hidden flex-shrink-0">
              {profile.club_logo_url ? (
                <img src={profile.club_logo_url} alt="" className="w-full h-full object-contain" />
              ) : (
                <Shield size={18} className="text-brand-400" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-white/30">Club</p>
              <p className="text-sm font-semibold text-white group-hover:text-brand-400 transition-colors truncate">
                {profile.club_name}
              </p>
            </div>
            <span className="text-xs text-brand-400 hidden sm:inline">View club</span>
            <ChevronRight size={16} className="text-white/25 group-hover:text-brand-400 transition-colors" />
          </Link>
        )}

        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/25 mb-4">About</p>
          <div className="rounded-2xl border border-white/[0.07] bg-dark-800/50 px-5 py-4">
            <p className="text-sm text-white/55 leading-relaxed whitespace-pre-wrap">
              {profile.bio?.trim() || "No bio added yet."}
            </p>
          </div>
        </div>

        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/25 mb-4">
            Career Statistics
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
            {STATS.map((s, i) => {
              const val = profile.career_totals[s.key] ?? 0;
              return (
                <motion.div
                  key={s.key}
                  initial={{ opacity: 0, y: 28, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ delay: 0.1 + i * 0.05, type: "spring", stiffness: 280, damping: 24 }}
                  className={`relative overflow-hidden rounded-2xl border ${s.border} bg-dark-800 p-5`}
                  style={{
                    background: `linear-gradient(135deg, ${s.gradientColor} 0%, transparent 60%), #1a1a1a`,
                  }}
                >
                  <div className={`w-9 h-9 rounded-xl ${s.iconBg} flex items-center justify-center mb-4`}>
                    {s.icon}
                  </div>
                  <div className={`text-5xl font-black ${s.text} tabular-nums leading-none`}>
                    <AnimatedNumber value={val} />
                  </div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-white/30 mt-2">
                    {s.label}
                  </p>
                </motion.div>
              );
            })}
          </div>

          {profile.tournament_stats.length > 0 ? (
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/25 mb-4">
                Season Breakdown
              </p>
              <div className="rounded-2xl border border-white/[0.07] overflow-hidden">
                <div className="grid grid-cols-[1fr_72px_36px_36px_36px_36px] gap-2 px-5 py-3 bg-dark-800/80 border-b border-white/[0.06]">
                  <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-white/30">Tournament</span>
                  <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-white/30 text-center">Season</span>
                  <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-amber-400/50 text-center">G</span>
                  <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-sky-400/50 text-center">A</span>
                  <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-yellow-400/50 text-center">Y</span>
                  <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-red-400/50 text-center">R</span>
                </div>
                {profile.tournament_stats.map((ts, i) => (
                  <div
                    key={ts.tournament_id}
                    className={`grid grid-cols-[1fr_72px_36px_36px_36px_36px] gap-2 px-5 py-4 bg-dark-800/40 ${
                      i < profile.tournament_stats.length - 1 ? "border-b border-white/[0.05]" : ""
                    }`}
                  >
                    <span className="text-sm font-semibold text-white/80 truncate">{ts.tournament_name}</span>
                    <span className="text-xs text-white/35 text-center self-center">{ts.season}</span>
                    <span className="text-sm font-bold text-amber-400 text-center">{ts.goals}</span>
                    <span className="text-sm font-bold text-sky-400 text-center">{ts.assists}</span>
                    <span className="text-sm font-bold text-yellow-400 text-center">{ts.yellow_cards}</span>
                    <span className="text-sm font-bold text-red-400 text-center">{ts.red_cards}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-white/[0.06] bg-dark-800/30 px-6 py-12 text-center">
              <p className="text-sm font-medium text-white/45 mb-1">
                {hasStats ? "No season breakdown yet." : "Stats appear after matches are logged."}
              </p>
              <p className="text-xs text-white/25 max-w-sm mx-auto">
                Goals, assists, and cards show up here once live match events are recorded for this player.
              </p>
              {clubHref && (
                <Link
                  href={clubHref}
                  className="inline-flex items-center gap-1.5 mt-5 text-sm text-brand-400 hover:text-brand-300"
                >
                  Browse club squad <ChevronRight size={14} />
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
