import Link from "next/link";
import {
  news as newsApi,
  offsetFromPage,
  PAGE_SIZE,
  errorMessage,
} from "@/lib/api";
import { Newspaper } from "lucide-react";
import EmptyState from "@/components/ui/EmptyState";
import LoadError from "@/components/ui/LoadError";
import Pagination from "@/components/ui/Pagination";
import { PageEnter, ScrollItem, ScrollStagger } from "@/components/ui/ScrollReveal";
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
    title: "News",
    description: PAGE_DESCRIPTIONS.news,
    path: "/news",
    page: pageFromSearchParams(searchParams),
  });
}

export default async function NewsPage({
  searchParams,
}: {
  searchParams: { page?: string };
}) {
  const page = Math.max(1, Number(searchParams.page) || 1);
  const offset = offsetFromPage(page);

  let loadError: string | null = null;
  let items: Awaited<ReturnType<typeof newsApi.list>>["items"] = [];
  let total = 0;
  let limit = PAGE_SIZE;
  let pageOffset = offset;

  try {
    const result = await newsApi.list(PAGE_SIZE, offset);
    items = result.items;
    total = result.total;
    limit = result.limit;
    pageOffset = result.offset;
  } catch (e) {
    console.error("[news] fetch failed:", e);
    loadError = errorMessage(e, "Could not load news right now.");
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <PageEnter className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 rounded-xl bg-brand-600/20 flex items-center justify-center">
          <Newspaper size={20} className="text-brand-400" />
        </div>
        <h1 className="section-title">News</h1>
      </PageEnter>

      {loadError ? (
        <PageEnter delay={0.08}>
          <LoadError title="Couldn't load news" message={loadError} />
        </PageEnter>
      ) : items.length === 0 ? (
        <PageEnter delay={0.08}>
          <EmptyState
            icon={Newspaper}
            title="No Articles Published Yet"
            message="Tournament news and match reports are on their way. Follow us on social media for the latest updates."
            action={{ label: "About the Tournament", href: "/about" }}
          />
        </PageEnter>
      ) : (
        <>
          <ScrollStagger className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {items.map((article) => (
              <ScrollItem key={article.id} className="h-full">
                <Link
                  href={`/news/${article.slug}`}
                  className="card h-full hover:border-brand-500/30 hover:bg-dark-600 hover:-translate-y-1 hover:shadow-lg hover:shadow-brand-600/5 group"
                >
                  {article.image_url && (
                    <div className="w-full h-44 rounded-xl overflow-hidden mb-4 bg-dark-600">
                      <img
                        src={article.image_url}
                        alt={article.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                  )}
                  <p className="text-xs text-brand-400 uppercase tracking-widest mb-2">
                    {article.published_at
                      ? new Date(article.published_at).toLocaleDateString("en-GB", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })
                      : ""}
                  </p>
                  <h2 className="text-sm font-semibold text-white leading-snug group-hover:text-brand-400 transition-colors line-clamp-3 mb-2">
                    {article.title}
                  </h2>
                  {article.excerpt && (
                    <p className="text-xs text-white/40 line-clamp-2">
                      {article.excerpt}
                    </p>
                  )}
                </Link>
              </ScrollItem>
            ))}
          </ScrollStagger>
          <Pagination
            total={total}
            limit={limit}
            offset={pageOffset}
            basePath="/news"
          />
        </>
      )}
    </div>
  );
}
