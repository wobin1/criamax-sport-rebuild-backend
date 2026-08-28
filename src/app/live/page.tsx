import {
  fixtures as fixturesApi,
  emptyPage,
  offsetFromPage,
  PAGE_SIZE,
  errorMessage,
} from "@/lib/api";
import LiveListClient from "@/components/public/LiveListClient";
import LoadError from "@/components/ui/LoadError";
import { PageEnter } from "@/components/ui/ScrollReveal";
import type { Fixture, Paginated } from "@/types";
import { Radio } from "lucide-react";
import type { Metadata } from "next";
import {
  listingPageMeta,
  PAGE_DESCRIPTIONS,
  pageFromSearchParams,
} from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: { page?: string };
}): Promise<Metadata> {
  return listingPageMeta({
    title: "Live Scores",
    description: PAGE_DESCRIPTIONS.live,
    path: "/live",
    page: pageFromSearchParams(searchParams),
  });
}

export default async function LivePage({
  searchParams,
}: {
  searchParams: { page?: string };
}) {
  const page = Math.max(1, Number(searchParams.page) || 1);
  const offset = offsetFromPage(page);

  let loadError: string | null = null;
  let result: Paginated<Fixture> = emptyPage<Fixture>();

  try {
    result = await fixturesApi.live({ limit: PAGE_SIZE, offset });
  } catch (e) {
    loadError = errorMessage(e, "Could not load live scores right now.");
  }

  if (loadError) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <PageEnter className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-green-500/20 flex items-center justify-center">
            <Radio size={20} className="text-green-400" />
          </div>
          <h1 className="section-title">Live Scores</h1>
        </PageEnter>
        <PageEnter delay={0.08}>
          <LoadError title="Couldn't load live scores" message={loadError} />
        </PageEnter>
      </div>
    );
  }

  return <LiveListClient initial={result} page={page} />;
}
