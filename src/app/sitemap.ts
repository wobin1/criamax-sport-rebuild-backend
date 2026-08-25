import type { MetadataRoute } from "next";
import {
  clubs as clubsApi,
  fixtures as fixturesApi,
  news as newsApi,
  players as playersApi,
} from "@/lib/api";
import { absoluteUrl } from "@/lib/seo";
import type { Paginated } from "@/types";

const PAGE_LIMIT = 100;
const MAX_PAGES = 50;

export const revalidate = 3600;

const STATIC_ROUTES: Array<{
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
}> = [
  { path: "/", changeFrequency: "hourly", priority: 1 },
  { path: "/live", changeFrequency: "always", priority: 0.9 },
  { path: "/fixtures", changeFrequency: "hourly", priority: 0.8 },
  { path: "/results", changeFrequency: "hourly", priority: 0.8 },
  { path: "/table", changeFrequency: "hourly", priority: 0.8 },
  { path: "/news", changeFrequency: "daily", priority: 0.7 },
  { path: "/clubs", changeFrequency: "weekly", priority: 0.7 },
  { path: "/about", changeFrequency: "monthly", priority: 0.6 },
];

async function paginateAll<T>(
  fetchPage: (limit: number, offset: number) => Promise<Paginated<T>>
): Promise<T[]> {
  const items: T[] = [];
  let offset = 0;
  for (let i = 0; i < MAX_PAGES; i += 1) {
    const page = await fetchPage(PAGE_LIMIT, offset);
    items.push(...page.items);
    if (page.items.length === 0) break;
    if (typeof page.total === "number" && items.length >= page.total) break;
    if (!page.has_more && page.items.length < PAGE_LIMIT) break;
    offset += PAGE_LIMIT;
  }
  return items;
}

async function safeCollect<T>(
  label: string,
  fn: () => Promise<T[]>
): Promise<T[]> {
  try {
    return await fn();
  } catch (error) {
    console.error(`[sitemap] ${label} failed:`, error);
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const staticEntries: MetadataRoute.Sitemap = STATIC_ROUTES.map((route) => ({
    url: absoluteUrl(route.path),
    lastModified: now,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  const [articles, clubList, playerList, fixtureList, liveList] =
    await Promise.all([
      safeCollect("news", () =>
        paginateAll((limit, offset) => newsApi.list(limit, offset))
      ),
      safeCollect("clubs", () =>
        paginateAll((limit, offset) =>
          clubsApi.list(true, { limit, offset })
        )
      ),
      safeCollect("players", () =>
        paginateAll((limit, offset) =>
          playersApi.list(undefined, true, { limit, offset })
        )
      ),
      safeCollect("fixtures", () =>
        paginateAll((limit, offset) =>
          fixturesApi.list(undefined, { limit, offset })
        )
      ),
      safeCollect("live", () =>
        paginateAll((limit, offset) => fixturesApi.live({ limit, offset }))
      ),
    ]);

  const newsEntries: MetadataRoute.Sitemap = articles.map((article) => ({
    url: absoluteUrl(`/news/${article.slug}`),
    lastModified: article.updated_at
      ? new Date(article.updated_at)
      : now,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  const clubEntries: MetadataRoute.Sitemap = clubList.map((club) => ({
    url: absoluteUrl(`/clubs/${club.id}`),
    lastModified: club.updated_at ? new Date(club.updated_at) : now,
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  const playerEntries: MetadataRoute.Sitemap = playerList.map((player) => ({
    url: absoluteUrl(`/players/${player.id}`),
    lastModified: player.updated_at ? new Date(player.updated_at) : now,
    changeFrequency: "weekly",
    priority: 0.5,
  }));

  const fixtureEntries: MetadataRoute.Sitemap = fixtureList.map((fixture) => ({
    url: absoluteUrl(`/fixtures/${fixture.id}`),
    lastModified: fixture.updated_at ? new Date(fixture.updated_at) : now,
    changeFrequency:
      fixture.status === "live"
        ? "always"
        : fixture.status === "scheduled"
          ? "daily"
          : "weekly",
    priority: fixture.status === "live" ? 0.9 : 0.6,
  }));

  const liveEntries: MetadataRoute.Sitemap = liveList.map((fixture) => ({
    url: absoluteUrl(`/live/${fixture.id}`),
    lastModified: now,
    changeFrequency: "always",
    priority: 0.9,
  }));

  return [
    ...staticEntries,
    ...newsEntries,
    ...clubEntries,
    ...playerEntries,
    ...fixtureEntries,
    ...liveEntries,
  ];
}
