import Link from "next/link";
import {
  clubs as clubsApi,
  offsetFromPage,
  PAGE_SIZE,
  errorMessage,
  emptyPage,
} from "@/lib/api";
import { Shield } from "lucide-react";
import EmptyState from "@/components/ui/EmptyState";
import LoadError from "@/components/ui/LoadError";
import Pagination from "@/components/ui/Pagination";
import { PageEnter, ScrollItem, ScrollStagger } from "@/components/ui/ScrollReveal";
import type { Club, Paginated } from "@/types";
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
    title: "Clubs",
    description: PAGE_DESCRIPTIONS.clubs,
    path: "/clubs",
    page: pageFromSearchParams(searchParams),
  });
}

export default async function ClubsPage({
  searchParams,
}: {
  searchParams: { page?: string };
}) {
  const page = Math.max(1, Number(searchParams.page) || 1);
  const offset = offsetFromPage(page);

  let loadError: string | null = null;
  let result: Paginated<Club> = emptyPage<Club>();

  try {
    result = await clubsApi.list(true, { limit: PAGE_SIZE, offset });
  } catch (e) {
    loadError = errorMessage(e, "Could not load clubs right now.");
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <PageEnter className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 rounded-xl bg-brand-600/20 flex items-center justify-center">
          <Shield size={20} className="text-brand-400" />
        </div>
        <h1 className="section-title">Clubs</h1>
      </PageEnter>

      {loadError ? (
        <PageEnter delay={0.08}>
          <LoadError title="Couldn't load clubs" message={loadError} />
        </PageEnter>
      ) : result.items.length === 0 ? (
        <PageEnter delay={0.08}>
          <EmptyState
            icon={Shield}
            title="No Clubs Registered Yet"
            message="Club registrations for the upcoming season are underway. Check back soon to see which teams will be competing."
            action={{ label: "About the Tournament", href: "/about" }}
          />
        </PageEnter>
      ) : (
        <>
          <ScrollStagger className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {result.items.map((club) => (
              <ScrollItem key={club.id} className="h-full">
                <Link
                  href={`/clubs/${club.id}`}
                  className="card h-full flex flex-col items-center text-center gap-4 hover:border-brand-500/30 hover:bg-dark-600 hover:-translate-y-1 hover:shadow-lg hover:shadow-brand-600/5 group"
                >
                  <div className="w-16 h-16 rounded-2xl bg-dark-600 border border-white/10 flex items-center justify-center overflow-hidden">
                    {club.logo_url ? (
                      <img
                        src={club.logo_url}
                        alt={club.name}
                        width={64}
                        height={64}
                        className="object-contain group-hover:scale-105 transition-transform duration-300 w-full h-full"
                      />
                    ) : (
                      <span className="text-lg font-bold text-white/30">
                        {(club.short_name ?? club.name).slice(0, 3).toUpperCase()}
                      </span>
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white group-hover:text-brand-400 transition-colors">
                      {club.name}
                    </p>
                    {club.home_ground && (
                      <p className="text-xs text-white/30 mt-0.5">
                        {club.home_ground}
                      </p>
                    )}
                  </div>
                </Link>
              </ScrollItem>
            ))}
          </ScrollStagger>
          <Pagination
            total={result.total}
            limit={result.limit}
            offset={result.offset}
            basePath="/clubs"
          />
        </>
      )}
    </div>
  );
}
