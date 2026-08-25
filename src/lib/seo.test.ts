import { afterEach, describe, expect, it, vi } from "vitest";
import {
  absoluteUrl,
  breadcrumbJsonLd,
  clubLabel,
  fixtureHeading,
  getSiteUrl,
  listingPageMeta,
  pageMeta,
  serializeJsonLd,
  sportsEventJsonLd,
} from "./seo";
import type { Fixture } from "@/types";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("getSiteUrl", () => {
  it("prefers NEXT_PUBLIC_SITE_URL", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://sports.crimax.ng/");
    expect(getSiteUrl()).toBe("https://sports.crimax.ng");
  });

  it("falls back to localhost when unset", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    vi.stubEnv("VERCEL_ENV", "");
    vi.stubEnv("VERCEL_URL", "");
    expect(getSiteUrl()).toBe("http://localhost:3000");
  });
});

describe("absoluteUrl", () => {
  it("joins paths against the site origin", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://sports.crimax.ng");
    expect(absoluteUrl("/news")).toBe("https://sports.crimax.ng/news");
    expect(absoluteUrl("/")).toBe("https://sports.crimax.ng/");
  });
});

describe("fixture helpers", () => {
  it("prefers short names in headings", () => {
    expect(
      fixtureHeading({
        home_club: { name: "Bagado United", short_name: "BAG" },
        away_club: { name: "Sabo Rangers", short_name: null },
      })
    ).toBe("BAG vs Sabo Rangers");
  });

  it("falls back to full club name", () => {
    expect(clubLabel({ name: "Green Atlas", short_name: null })).toBe(
      "Green Atlas"
    );
  });
});

describe("pageMeta", () => {
  it("sets a self-referencing canonical and Open Graph locale", () => {
    const meta = pageMeta({
      title: "News",
      description: "Tournament news",
      path: "/news",
    });
    expect(meta.alternates).toEqual({ canonical: "/news" });
    expect(meta.openGraph?.locale).toBe("en_NG");
    expect(meta.twitter).toMatchObject({ card: "summary_large_image" });
  });

  it("paginates listing canonicals", () => {
    const page1 = listingPageMeta({
      title: "Clubs",
      description: "Clubs",
      path: "/clubs",
      page: 1,
    });
    const page2 = listingPageMeta({
      title: "Clubs",
      description: "Clubs",
      path: "/clubs",
      page: 2,
    });
    expect(page1.alternates).toEqual({ canonical: "/clubs" });
    expect(page2.title).toBe("Clubs (page 2)");
    expect(page2.alternates).toEqual({ canonical: "/clubs?page=2" });
  });
});

describe("JSON-LD", () => {
  it("escapes script breakouts", () => {
    expect(serializeJsonLd({ title: "</script>alert(1)" })).toContain(
      "\\u003c/script>"
    );
  });

  it("emits SportsEvent with WAT start time", () => {
    const fixture = {
      id: "fix-1",
      tournament_name: "Premier Division",
      home_club: { name: "Bagado United", short_name: "BAG" },
      away_club: { name: "Sabo Rangers", short_name: "SAB" },
      match_date: "2026-08-25",
      match_time: "15:00",
      venue: "Murtala Square",
      round: "Matchday 3",
      status: "scheduled",
      home_score: 0,
      away_score: 0,
    } as Fixture;
    const json = sportsEventJsonLd(fixture);
    expect(json["@type"]).toBe("SportsEvent");
    expect(json.startDate).toBe("2026-08-25T15:00:00+01:00");
    expect(json.eventStatus).toBe("https://schema.org/EventScheduled");
  });

  it("builds breadcrumb absolute URLs", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://sports.crimax.ng");
    const json = breadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "News", path: "/news" },
    ]);
    const items = json.itemListElement as Array<{ item: string }>;
    expect(items[1].item).toBe("https://sports.crimax.ng/news");
  });
});
