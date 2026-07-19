import { news as newsApi } from "@/lib/api";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import NewsArticleView from "@/components/news/NewsArticleView";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const article = await newsApi.get(params.slug).catch(() => null);
  if (!article) return {};
  return {
    title: article.title,
    description: article.excerpt ?? undefined,
    openGraph: { images: article.image_url ? [article.image_url] : [] },
  };
}

export default async function ArticlePage({ params }: { params: { slug: string } }) {
  const article = await newsApi.get(params.slug).catch(() => null);
  if (!article) notFound();

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <NewsArticleView article={article} />
    </div>
  );
}
