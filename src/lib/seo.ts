import type { Metadata } from "next";
import type { Club, Fixture, NewsArticle, PlayerProfile } from "@/types";

export const SITE_NAME = "Crimax Sports";
export const SITE_DESCRIPTION =
  "Nigeria's premier grassroots football tournament in Kaduna. Live scores, fixtures, results, and league tables.";
export const HTML_LANG = "en-NG";
export const OG_LOCALE = "en_NG";
export const CONTACT_EMAIL = "sports@crimax.ng";
export const CONTACT_PHONE = "+2348101440236";
export const CONTACT_GMAIL_COMPOSE_URL = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(CONTACT_EMAIL)}`;
export const SOCIAL_SAME_AS = [
  "https://www.facebook.com/profile.php?id=61583523904121",
  "https://www.instagram.com/crimax_sports1/",
] as const;

export const PAGE_DESCRIPTIONS = {
  news: "Match reports, club stories, and tournament news from Crimax Sports — Kaduna's premier grassroots football competition.",
  fixtures:
    "Upcoming Crimax Sports fixtures in Kaduna: kick-off times, venues, and matchday schedules for the current season.",
  results:
    "Full-time scores and match results from Crimax Sports, Kaduna's grassroots football tournament.",
  table:
    "Official Crimax Sports league table: points, goal difference, and standings for the current Kaduna season.",
  live: "Live scores and in-play updates from Crimax Sports matches in Kaduna. Follow goals, cards, and the clock in real time.",
  clubs:
    "Clubs competing in Crimax Sports — squads, home grounds, and profiles from Kaduna grassroots football.",
  about:
    "Crimax Sports is Kaduna's premier grassroots football tournament — raising the bar for competitive local football in Nigeria.",
} as const;

export function getSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/$/, "");
  if (process.env.VERCEL_ENV === "production") return "https://sports.crimax.ng";
  const vercel = process.env.VERCEL_URL?.trim();
  if (vercel) return `https://${vercel.replace(/\/$/, "")}`;
  return "http://localhost:3000";
}

export function absoluteUrl(path = "/"): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  if (normalized === "/") return `${getSiteUrl()}/`;
  return `${getSiteUrl()}${normalized}`;
}

export function clubLabel(club: {
  name: string;
  short_name?: string | null;
}): string {
  return club.short_name || club.name;
}

export function fixtureHeading(fixture: {
  home_club: { name: string; short_name?: string | null };
  away_club: { name: string; short_name?: string | null };
}): string {
  return `${clubLabel(fixture.home_club)} vs ${clubLabel(fixture.away_club)}`;
}

export function fixtureDescription(fixture: Fixture): string {
  const heading = fixtureHeading(fixture);
  const bits = [
    heading,
    fixture.round,
    fixture.venue,
    fixture.match_date,
    fixture.tournament_name,
  ].filter(Boolean);
  const score =
    fixture.status === "completed" || fixture.status === "live"
      ? `${fixture.home_score}–${fixture.away_score}`
      : null;
  const lead = score ? `${heading} ${score}` : heading;
  return `${lead} — ${bits.slice(1).join(" · ") || "Crimax Sports match"} in Kaduna.`;
}

export type PageMetaInput = {
  title: string;
  description: string;
  path: string;
  images?: Array<string | null | undefined>;
  type?: "website" | "article";
  publishedTime?: string | null;
  modifiedTime?: string | null;
  authors?: string[];
  noIndex?: boolean;
  absoluteTitle?: boolean;
};

export function pageMeta({
  title,
  description,
  path,
  images,
  type = "website",
  publishedTime,
  modifiedTime,
  authors,
  noIndex,
  absoluteTitle,
}: PageMetaInput): Metadata {
  const ogImages = images?.filter((src): src is string => Boolean(src));
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    robots: noIndex
      ? { index: false, follow: false, nocache: true }
      : { index: true, follow: true },
    openGraph: {
      type,
      locale: OG_LOCALE,
      siteName: SITE_NAME,
      title,
      description,
      url: path,
      ...(ogImages?.length ? { images: ogImages } : {}),
      ...(publishedTime ? { publishedTime } : {}),
      ...(modifiedTime ? { modifiedTime } : {}),
      ...(authors?.length ? { authors } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(ogImages?.length ? { images: ogImages } : {}),
    },
  };
}

export function listingPageMeta(opts: {
  title: string;
  description: string;
  path: string;
  page?: number;
}): Metadata {
  const page = opts.page && opts.page > 1 ? opts.page : undefined;
  return pageMeta({
    title: page ? `${opts.title} (page ${page})` : opts.title,
    description: opts.description,
    path: page ? `${opts.path}?page=${page}` : opts.path,
  });
}

export function pageFromSearchParams(searchParams: { page?: string }): number {
  return Math.max(1, Number(searchParams.page) || 1);
}

/** Escape `<` so JSON-LD cannot break out of a script tag. */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

type JsonLd = Record<string, unknown>;

export function organizationJsonLd(): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "SportsOrganization",
    name: SITE_NAME,
    url: absoluteUrl("/"),
    email: CONTACT_EMAIL,
    telephone: CONTACT_PHONE,
    description: SITE_DESCRIPTION,
    sport: "Soccer",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Kaduna",
      addressCountry: "NG",
    },
    sameAs: [...SOCIAL_SAME_AS],
  };
}

export function webSiteJsonLd(): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: absoluteUrl("/"),
    description: SITE_DESCRIPTION,
    inLanguage: HTML_LANG,
    publisher: { "@type": "SportsOrganization", name: SITE_NAME },
  };
}

export function breadcrumbJsonLd(
  items: Array<{ name: string; path: string }>
): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function newsArticleJsonLd(article: NewsArticle): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: article.title,
    description: article.excerpt || undefined,
    image: article.image_url || undefined,
    datePublished: article.published_at || article.created_at,
    dateModified: article.updated_at,
    mainEntityOfPage: absoluteUrl(`/news/${article.slug}`),
    author: article.author_name
      ? { "@type": "Person", name: article.author_name }
      : { "@type": "SportsOrganization", name: SITE_NAME },
    publisher: {
      "@type": "SportsOrganization",
      name: SITE_NAME,
      url: absoluteUrl("/"),
    },
  };
}

export function sportsTeamJsonLd(club: Club): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "SportsTeam",
    name: club.name,
    alternateName: club.short_name || undefined,
    sport: "Soccer",
    url: absoluteUrl(`/clubs/${club.id}`),
    logo: club.logo_url || undefined,
    description: club.description || `${club.name} — Crimax Sports club in Kaduna.`,
    foundingDate: club.founded_year ? String(club.founded_year) : undefined,
    location: club.home_ground
      ? { "@type": "Place", name: club.home_ground, address: "Kaduna, Nigeria" }
      : { "@type": "Place", name: "Kaduna", address: "Nigeria" },
    memberOf: { "@type": "SportsOrganization", name: SITE_NAME },
  };
}

function eventStatus(status: Fixture["status"]): string {
  switch (status) {
    case "cancelled":
      return "https://schema.org/EventCancelled";
    case "postponed":
      return "https://schema.org/EventPostponed";
    default:
      return "https://schema.org/EventScheduled";
  }
}

function fixtureStartIso(fixture: Fixture): string {
  const time = fixture.match_time
    ? fixture.match_time.length === 5
      ? `${fixture.match_time}:00`
      : fixture.match_time
    : "00:00:00";
  return `${fixture.match_date}T${time}+01:00`;
}

export function sportsEventJsonLd(fixture: Fixture, path?: string): JsonLd {
  const name = fixtureHeading(fixture);
  return {
    "@context": "https://schema.org",
    "@type": "SportsEvent",
    name,
    description: fixtureDescription(fixture),
    url: absoluteUrl(path ?? `/fixtures/${fixture.id}`),
    startDate: fixtureStartIso(fixture),
    eventStatus: eventStatus(fixture.status),
    sport: "Soccer",
    location: fixture.venue
      ? { "@type": "Place", name: fixture.venue, address: "Kaduna, Nigeria" }
      : { "@type": "Place", name: "Kaduna", address: "Nigeria" },
    homeTeam: {
      "@type": "SportsTeam",
      name: fixture.home_club.name,
    },
    awayTeam: {
      "@type": "SportsTeam",
      name: fixture.away_club.name,
    },
    organizer: { "@type": "SportsOrganization", name: SITE_NAME },
    superEvent: fixture.tournament_name
      ? { "@type": "SportsEvent", name: fixture.tournament_name }
      : undefined,
  };
}

export function playerJsonLd(profile: PlayerProfile): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.full_name,
    url: absoluteUrl(`/players/${profile.id}`),
    image: profile.photo_url || undefined,
    nationality: profile.nationality || undefined,
    jobTitle: profile.position
      ? profile.position.charAt(0).toUpperCase() + profile.position.slice(1)
      : "Footballer",
    memberOf: profile.club_name
      ? { "@type": "SportsTeam", name: profile.club_name }
      : { "@type": "SportsOrganization", name: SITE_NAME },
    description: `${profile.full_name} — ${profile.position ?? "player"} at ${
      profile.club_name ?? SITE_NAME
    }.`,
  };
}
