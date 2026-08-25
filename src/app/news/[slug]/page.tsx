import { news as newsApi } from "@/lib/api";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import NewsArticleView from "@/components/news/NewsArticleView";
import JsonLd from "@/components/seo/JsonLd";
import {
  breadcrumbJsonLd,
  newsArticleJsonLd,
  pageMeta,
} from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const article = await newsApi.get(params.slug).catch(() => null);
  if (!article) return { title: "Article" };
  return pageMeta({
    title: article.title,
    description: article.excerpt ?? `${article.title} — Crimax Sports news from Kaduna.`,
    path: `/news/${article.slug}`,
    images: [article.image_url],
    type: "article",
    publishedTime: article.published_at,
    modifiedTime: article.updated_at,
    authors: article.author_name ? [article.author_name] : undefined,
  });
}

export default async function ArticlePage({ params }: { params: { slug: string } }) {
  const article = await newsApi.get(params.slug).catch(() => null);
  if (!article) notFound();

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <JsonLd data={newsArticleJsonLd(article)} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "News", path: "/news" },
          { name: article.title, path: `/news/${article.slug}` },
        ])}
      />
      <NewsArticleView article={article} />
    </div>
  );
}
