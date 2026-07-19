"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { news as newsApi } from "@/lib/api";
import type { NewsArticle } from "@/types";
import AdminDetailChrome from "@/components/admin/AdminDetailChrome";
import NewsArticleView from "@/components/news/NewsArticleView";

export default function AdminNewsPreviewPage() {
  const { id } = useParams<{ id: string }>();
  const [article, setArticle] = useState<NewsArticle | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const a = await newsApi.getAdmin(id);
        if (!cancelled) setArticle(a);
      } catch (e: unknown) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Failed to load article");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="flex h-56 items-center justify-center">
        <div className="h-7 w-7 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
      </div>
    );
  }

  if (error || !article) {
    return (
      <AdminDetailChrome backHref="/admin/news" backLabel="News">
        <p className="text-sm text-white/50">{error || "Article not found."}</p>
      </AdminDetailChrome>
    );
  }

  return (
    <AdminDetailChrome
      backHref="/admin/news"
      backLabel="News"
      title={article.title}
      actions={[
        { label: "Edit article", href: `/admin/news/${article.id}/edit`, variant: "primary" },
        ...(article.is_published && article.slug
          ? [{ label: "View public", href: `/news/${article.slug}` }]
          : []),
      ]}
    >
      <div className="rounded-2xl border border-white/5 bg-dark-900/40 px-4 py-6 sm:px-6">
        <NewsArticleView article={article} showBackLink={false} />
      </div>
    </AdminDetailChrome>
  );
}
