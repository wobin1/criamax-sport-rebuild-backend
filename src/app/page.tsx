import Link from "next/link";
import { ArrowRight, Trophy, Users, Calendar, Zap, BarChart3 } from "lucide-react";
import EmptyState from "@/components/ui/EmptyState";
import { ScrollItem, ScrollReveal, ScrollStagger } from "@/components/ui/ScrollReveal";
import { fixtures, standings, tournaments, news } from "@/lib/api";
import FixtureCard from "@/components/public/FixtureCard";
import StandingsTable from "@/components/public/StandingsTable";
import { pageMeta, SITE_DESCRIPTION, SITE_NAME } from "@/lib/seo";

export const metadata = pageMeta({
  title: SITE_NAME,
  description: SITE_DESCRIPTION,
  path: "/",
  absoluteTitle: true,
});

async function getData() {
  try {
    const [currentTournament] = await Promise.allSettled([tournaments.current()]);
    const tid =
      currentTournament.status === "fulfilled" ? currentTournament.value.id : null;

    const [liveFixtures, upcomingFixtures, table, latestNews] =
      await Promise.allSettled([
        fixtures.live({ limit: 6 }),
        fixtures.list(
          { tournament_id: tid ?? undefined, status: "scheduled" },
          { limit: 6 }
        ),
        tid ? standings.get(tid) : Promise.resolve(null),
        news.list(4),
      ]);

    return {
      tournament:
        currentTournament.status === "fulfilled" ? currentTournament.value : null,
      liveFixtures:
        liveFixtures.status === "fulfilled" ? (liveFixtures.value.items ?? []) : [],
      upcomingFixtures:
        upcomingFixtures.status === "fulfilled"
          ? (upcomingFixtures.value.items ?? [])
          : [],
      table: table.status === "fulfilled" ? table.value : null,
      latestNews:
        latestNews.status === "fulfilled" ? (latestNews.value.items ?? []) : [],
    };
  } catch {
    return {
      tournament: null,
      liveFixtures: [],
      upcomingFixtures: [],
      table: null,
      latestNews: [],
    };
  }
}

export default async function HomePage() {
  const {
    tournament,
    liveFixtures = [],
    upcomingFixtures = [],
    table,
    latestNews = [],
  } = await getData();

  return (
    <div>
      <section className="relative overflow-hidden min-h-[85vh] flex items-center">
        {/* Background image */}
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?w=1920&q=80"
            alt=""
            className="w-full h-full object-cover object-center"
          />
          {/* Layered dark overlays */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#0d0a1e]/95 via-[#0d0a1e]/75 to-[#0d0a1e]/40" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0d0a1e]/80 via-transparent to-[#0d0a1e]/30" />
        </div>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(124,58,237,0.25)_0%,_transparent_60%)]" />
        <div className="absolute inset-0 bg-[url('/pattern.svg')] opacity-5" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <ScrollStagger className="max-w-3xl" stagger={0.12}>
            {tournament && (
              <ScrollItem>
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-600/20 border border-brand-500/30 text-brand-400 text-xs font-semibold uppercase tracking-widest mb-6">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-400" />
                  {tournament.name} · {tournament.season}
                </div>
              </ScrollItem>
            )}

            <ScrollItem>
              <h1 className="font-display text-6xl md:text-8xl tracking-widest uppercase text-white leading-none mb-6">
                Crimax
                <br />
                <span className="text-brand-400">Sports</span>
              </h1>
            </ScrollItem>

            <ScrollItem>
              <p className="text-lg md:text-xl text-white/50 leading-relaxed mb-10 max-w-xl">
                Nigeria&apos;s premier grassroots football tournament in Kaduna — live
                scores, fixtures, and real competition at its finest.
              </p>
            </ScrollItem>

            <ScrollItem>
              <div className="flex flex-wrap items-center gap-4">
                <Link href="/live" className="btn-primary text-base px-7 py-3.5">
                  <Zap size={18} />
                  Live Scores
                </Link>
                <Link href="/fixtures" className="btn-secondary text-base px-7 py-3.5">
                  View Fixtures
                  <ArrowRight size={18} />
                </Link>
              </div>
            </ScrollItem>
          </ScrollStagger>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-brand-500/20 to-transparent" />
      </section>

      {liveFixtures.length > 0 && (
        <section className="bg-green-500/5 border-y border-green-500/10 py-6">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <ScrollReveal>
              <div className="flex items-center gap-3 mb-5">
                <span className="live-dot" />
                <span className="text-green-400 font-semibold text-sm uppercase tracking-widest">
                  Live Now
                </span>
              </div>
            </ScrollReveal>
            <ScrollStagger className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {liveFixtures.map((f) => (
                <ScrollItem key={f.id} className="h-full">
                  <FixtureCard fixture={f} />
                </ScrollItem>
              ))}
            </ScrollStagger>
          </div>
        </section>
      )}

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {tournament ? (
          <ScrollStagger className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { icon: Trophy, label: "Tournament", value: tournament.name },
              { icon: Users, label: "Clubs", value: String(tournament.club_count) },
              { icon: Calendar, label: "Season", value: tournament.season },
              { icon: Zap, label: "Status", value: tournament.status },
            ].map(({ icon: Icon, label, value }) => (
              <ScrollItem key={label} className="h-full">
                <div className="card text-center h-full">
                  <Icon size={20} className="text-brand-400 mx-auto mb-3" />
                  <p className="text-xs text-white/30 uppercase tracking-widest mb-1">{label}</p>
                  <p className="text-base font-bold text-white capitalize">{value}</p>
                </div>
              </ScrollItem>
            ))}
          </ScrollStagger>
        ) : (
          <ScrollReveal>
            <div className="card flex items-center gap-5 px-7 py-6 border-white/5">
              <div className="w-10 h-10 rounded-xl bg-brand-600/10 border border-brand-500/15 flex items-center justify-center flex-shrink-0">
                <Trophy size={18} className="text-brand-400/60" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white/50">Season details coming soon</p>
                <p className="text-xs text-white/25 mt-0.5">
                  Tournament info will appear here once the season is set up. Check back shortly.
                </p>
              </div>
            </div>
          </ScrollReveal>
        )}
      </section>

      {/* About — mission statement */}
      <section className="border-t border-white/5 bg-dark-800/60 py-24">
        <ScrollStagger className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center" stagger={0.12}>
          <ScrollItem>
            <p className="text-xs font-semibold uppercase tracking-widest text-brand-400 mb-5">
              About Crimax Sports
            </p>
          </ScrollItem>
          <ScrollItem>
            <h2 className="font-display text-5xl md:text-6xl lg:text-7xl uppercase tracking-widest text-white leading-none mb-8">
              Raising the Bar<br />
              <span className="text-brand-400">for Grassroots</span><br />
              Football
            </h2>
          </ScrollItem>
          <ScrollItem>
            <p className="text-lg md:text-xl text-white/50 leading-relaxed max-w-2xl mx-auto mb-10">
              Crimax Sports is Kaduna&apos;s premier competitive football tournament —
              built from the ground up to give local talent the platform they deserve.
              Real fixtures, live scores, and professional standards at the grassroots level.
            </p>
          </ScrollItem>
          <ScrollItem>
            <Link href="/about" className="btn-secondary text-base px-7 py-3.5">
              Our Story <ArrowRight size={18} />
            </Link>
          </ScrollItem>
        </ScrollStagger>
      </section>

      {/* About — pillars */}
      <section className="border-b border-white/5 bg-dark-800/40 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollStagger className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Trophy,
                title: "Premier Competition",
                desc: "Structured leagues with real stakes, genuine promotion pressure, and trophies worth lifting.",
              },
              {
                icon: Zap,
                title: "Professional Standards",
                desc: "Full match fixtures, live scores, and official standings updated in real time — every matchday.",
              },
              {
                icon: Users,
                title: "Community First",
                desc: "Rooted in Kaduna, we celebrate local clubs, local players, and the fans who show up every weekend.",
              },
              {
                icon: Calendar,
                title: "Developing Talent",
                desc: "A stage for the next generation of Nigerian football stars — and a platform for scouts to find them.",
              },
            ].map(({ icon: Icon, title, desc }) => (
              <ScrollItem key={title} className="h-full">
                <div className="card py-8 px-6 flex flex-col gap-5 h-full hover:border-brand-500/30 hover:-translate-y-1">
                  <div className="w-12 h-12 rounded-xl bg-brand-600/15 border border-brand-500/20 flex items-center justify-center">
                    <Icon size={22} className="text-brand-400" />
                  </div>
                  <div>
                    <p className="text-base font-semibold text-white mb-2">{title}</p>
                    <p className="text-sm text-white/45 leading-relaxed">{desc}</p>
                  </div>
                </div>
              </ScrollItem>
            ))}
          </ScrollStagger>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <ScrollStagger className="grid grid-cols-1 lg:grid-cols-5 gap-8 lg:items-stretch" stagger={0.14}>
          <ScrollItem className="lg:col-span-3 flex flex-col">
            <div className="flex items-center justify-between mb-6">
              <h2 className="section-title">Upcoming Fixtures</h2>
              <Link href="/fixtures" className="text-sm text-brand-400 hover:text-brand-300 flex items-center gap-1">
                View all <ArrowRight size={14} />
              </Link>
            </div>
            {upcomingFixtures.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1">
                {upcomingFixtures.map((f) => (
                  <FixtureCard key={f.id} fixture={f} />
                ))}
              </div>
            ) : (
              <EmptyState
                icon={Calendar}
                title="No Upcoming Fixtures"
                message="The fixture list is being finalised. Check back soon for the matchday schedule."
                action={{ label: "View All Fixtures", href: "/fixtures" }}
                size="sm"
              />
            )}
          </ScrollItem>

          <ScrollItem className="lg:col-span-2 flex flex-col min-h-0">
            <div className="flex items-center justify-between mb-6">
              <h2 className="section-title">League Table</h2>
              <Link href="/table" className="text-sm text-brand-400 hover:text-brand-300 flex items-center gap-1">
                Full table <ArrowRight size={14} />
              </Link>
            </div>
            <div className="flex-1 min-h-0 flex flex-col">
              {table ? (
                <StandingsTable
                  standings={{ ...table, table: table.table.slice(0, 8) }}
                  compact
                />
              ) : (
                <EmptyState
                  icon={BarChart3}
                  title="Standings Coming Soon"
                  message="The table updates after each completed match."
                  action={{ label: "View Full Table", href: "/table" }}
                  size="sm"
                />
              )}
            </div>
          </ScrollItem>
        </ScrollStagger>
      </section>

      {latestNews.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
          <ScrollReveal>
            <div className="flex items-center justify-between mb-6">
              <h2 className="section-title">Latest News</h2>
              <Link href="/news" className="text-sm text-brand-400 hover:text-brand-300 flex items-center gap-1">
                View all <ArrowRight size={14} />
              </Link>
            </div>
          </ScrollReveal>
          <ScrollStagger className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {latestNews.map((article) => (
              <ScrollItem key={article.id} className="h-full">
                <Link
                  href={`/news/${article.slug}`}
                  className="card h-full hover:border-brand-500/30 hover:bg-dark-600 hover:-translate-y-1 hover:shadow-lg hover:shadow-brand-600/5 transition-all group"
                >
                  {article.image_url && (
                    <div className="w-full h-36 rounded-xl overflow-hidden mb-4 bg-dark-600">
                      <img
                        src={article.image_url}
                        alt={article.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                  )}
                  <p className="text-xs text-white/30 mb-2">
                    {article.published_at
                      ? new Date(article.published_at).toLocaleDateString("en-GB", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })
                      : ""}
                  </p>
                  <h3 className="text-sm font-semibold text-white leading-snug group-hover:text-brand-400 transition-colors line-clamp-3">
                    {article.title}
                  </h3>
                </Link>
              </ScrollItem>
            ))}
          </ScrollStagger>
        </section>
      )}
    </div>
  );
}
