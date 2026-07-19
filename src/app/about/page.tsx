import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Trophy, Star, Users, Zap, Mail, Phone, Facebook, Instagram } from "lucide-react";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Crimax Sports is Kaduna's premier grassroots football tournament — raising the bar for competitive local football in Nigeria.",
};

const PILLARS = [
  {
    icon: Trophy,
    title: "Premier Competition",
    description:
      "Structured leagues with real stakes, genuine promotion pressure, and trophies worth lifting. We run a tournament that means something.",
  },
  {
    icon: Star,
    title: "Professional Standards",
    description:
      "Full match fixtures, live scores, and official standings updated in real time. The same infrastructure you'd expect from the top flight.",
  },
  {
    icon: Users,
    title: "Community First",
    description:
      "Rooted in Kaduna, we celebrate local clubs, local players, and the fans who show up every weekend regardless of the weather.",
  },
  {
    icon: Zap,
    title: "Developing Talent",
    description:
      "A stage for the next generation of Nigerian football stars to prove themselves — and for scouts to find them.",
  },
];

export default function AboutPage() {
  return (
    <div className="animate-fade-in w-full overflow-x-hidden">
      {/* Hero */}
      <section className="relative overflow-hidden min-h-[50vh] flex items-center">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=1920&q=80"
            alt=""
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0d0a1e]/90 via-[#0d0a1e]/75 to-[#0d0a1e]/95 md:bg-gradient-to-r md:from-[#0d0a1e]/95 md:via-[#0d0a1e]/80 md:to-[#0d0a1e]/50" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0d0a1e]/70 via-transparent to-transparent" />
        </div>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(124,58,237,0.2)_0%,_transparent_60%)]" />

        <div className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-24 text-center md:text-left">
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-400 mb-4">
            About Us
          </p>
          <h1 className="font-display text-4xl sm:text-5xl md:text-7xl uppercase tracking-[0.12em] md:tracking-widest text-white leading-[0.95] mb-6 max-w-3xl mx-auto md:mx-0">
            Raising the Bar<br />
            <span className="text-brand-400">for Grassroots</span><br />
            Football
          </h1>
          <p className="text-base sm:text-lg text-white/50 max-w-xl leading-relaxed mx-auto md:mx-0">
            Kaduna&apos;s most competitive football tournament — built from the ground
            up for the players, clubs, and fans who deserve better.
          </p>
        </div>
      </section>

      {/* Mission */}
      <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div className="min-w-0 text-center md:text-left">
            <h2 className="font-display text-3xl md:text-4xl uppercase tracking-wide text-white mb-8 leading-tight">
              More Than a<br />
              <span className="text-brand-400">Tournament</span>
            </h2>
            <div className="space-y-5 text-white/60 leading-relaxed">
              <p>
                Crimax Sports is Kaduna&apos;s premier competitive football tournament —
                built from the ground up to give local talent the platform they deserve.
                We run our tournament to the standards you&apos;d expect from the top
                flight: structured fixtures, live scoring, real standings, and media
                coverage that tells each team&apos;s story.
              </p>
              <p>
                Grassroots football in Nigeria has always produced exceptional players.
                What it&apos;s lacked is the infrastructure to match. Crimax Sports is
                changing that — one matchday at a time.
              </p>
              <p>
                Whether you&apos;re a player looking to compete at the highest local
                level, a club building something special, or a fan who lives for the
                game — you&apos;re part of something bigger here. Join us as we build
                the most credible football tournament in the North.
              </p>
            </div>
            <Link
              href="/fixtures"
              className="btn-primary mt-8 inline-flex"
            >
              View Fixtures <ArrowRight size={16} />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-4 min-w-0">
            {[
              { value: "100%", label: "Grassroots Focused" },
              { value: "Live", label: "Real-Time Scores" },
              { value: "Kaduna", label: "Based & Proud" },
              { value: "Open", label: "To All Clubs" },
            ].map(({ value, label }) => (
              <div key={label} className="card text-center py-10">
                <p className="font-display text-3xl text-brand-400 tracking-wider mb-2">
                  {value}
                </p>
                <p className="text-xs text-white/30 uppercase tracking-widest">
                  {label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pillars */}
      <section className="border-t border-white/5 bg-dark-800/40 w-full">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20">
          <div className="text-center mb-14">
            <h2 className="section-title mb-3">What We Stand For</h2>
            <p className="text-white/40 text-sm max-w-lg mx-auto">
              Four principles that guide everything we do on and off the pitch.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {PILLARS.map(({ icon: Icon, title, description }) => (
              <div key={title} className="card group hover:border-brand-500/30 transition-colors min-w-0">
                <div className="w-10 h-10 rounded-xl bg-brand-600/15 border border-brand-500/20 flex items-center justify-center mb-5 group-hover:bg-brand-600/25 transition-colors">
                  <Icon size={18} className="text-brand-400" />
                </div>
                <h3 className="text-sm font-semibold text-white mb-2">{title}</h3>
                <p className="text-xs text-white/40 leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20">
        <div className="card text-center py-12 sm:py-16 px-5 sm:px-8 border-brand-500/20 bg-gradient-to-br from-brand-600/10 to-transparent">
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-400 mb-4">
            Be Part of History
          </p>
          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl uppercase tracking-wide text-white mb-5 leading-tight">
            Every Great Club<br />
            <span className="text-brand-400">Starts Somewhere</span>
          </h2>
          <p className="text-white/50 max-w-md mx-auto mb-8 leading-relaxed">
            Yours could start here. Get in touch to register your club or follow us
            for fixtures, results, and news from every matchday.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <a href="mailto:sports@crimax.ng" className="btn-primary">
              <Mail size={16} />
              Contact Us
            </a>
            <Link href="/fixtures" className="btn-secondary">
              View Fixtures <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* Contact */}
      <section className="border-t border-white/5 bg-dark-800/40 w-full">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <h2 className="section-title mb-10 text-center md:text-left">Get in Touch</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            <a
              href="mailto:sports@crimax.ng"
              className="card flex items-center gap-4 hover:border-brand-500/30 transition-colors group min-w-0"
            >
              <div className="w-10 h-10 rounded-xl bg-brand-600/15 flex items-center justify-center flex-shrink-0 group-hover:bg-brand-600/25 transition-colors">
                <Mail size={18} className="text-brand-400" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-white/30 uppercase tracking-widest mb-1">Email</p>
                <p className="text-sm text-white font-medium break-all">sports@crimax.ng</p>
              </div>
            </a>

            <a
              href="tel:+2348144169123"
              className="card flex items-center gap-4 hover:border-brand-500/30 transition-colors group min-w-0"
            >
              <div className="w-10 h-10 rounded-xl bg-brand-600/15 flex items-center justify-center flex-shrink-0 group-hover:bg-brand-600/25 transition-colors">
                <Phone size={18} className="text-brand-400" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-white/30 uppercase tracking-widest mb-1">Phone</p>
                <p className="text-sm text-white font-medium">+234 814 416 9123</p>
              </div>
            </a>

            <div className="card min-w-0 md:col-span-2 lg:col-span-1">
              <p className="text-xs text-white/30 uppercase tracking-widest mb-3">Follow Us</p>
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href="https://www.facebook.com/profile.php?id=61583523904121"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5 hover:bg-brand-600/20 text-white/50 hover:text-brand-400 text-sm transition-colors"
                >
                  <Facebook size={15} className="flex-shrink-0" />
                  <span>Facebook</span>
                </a>
                <a
                  href="https://www.instagram.com/crimax_sports1/"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5 hover:bg-brand-600/20 text-white/50 hover:text-brand-400 text-sm transition-colors"
                >
                  <Instagram size={15} className="flex-shrink-0" />
                  <span>Instagram</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
