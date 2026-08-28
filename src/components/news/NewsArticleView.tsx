import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import DOMPurify from "isomorphic-dompurify";
import type { NewsArticle } from "@/types";
import { PageEnter } from "@/components/ui/ScrollReveal";

interface Props {
  article: NewsArticle;
  backHref?: string;
  backLabel?: string;
  showBackLink?: boolean;
}

export default function NewsArticleView({
  article,
  backHref = "/news",
  backLabel = "Back to News",
  showBackLink = true,
}: Props) {
  const safeContent = DOMPurify.sanitize(article.content, {
    USE_PROFILES: { html: true },
  });

  return (
    <PageEnter className="max-w-3xl mx-auto px-0 py-2">
      {showBackLink && (
        <Link
          href={backHref}
          className="inline-flex items-center gap-2 text-sm text-white/40 hover:text-white mb-8 transition-colors"
        >
          <ArrowLeft size={14} /> {backLabel}
        </Link>
      )}

      {article.image_url && (
        <div className="w-full h-64 md:h-80 rounded-2xl overflow-hidden mb-8 bg-dark-700">
          <img
            src={article.image_url}
            alt={article.title}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3 text-xs text-white/30 mb-4">
        {article.published_at && (
          <span>
            {new Date(article.published_at).toLocaleDateString("en-GB", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </span>
        )}
        {article.author_name && (
          <>
            <span>·</span>
            <span>By {article.author_name}</span>
          </>
        )}
        {!article.is_published && (
          <span className="badge bg-amber-500/10 text-amber-400">Draft</span>
        )}
      </div>

      <h1 className="text-3xl font-bold text-white mb-6 leading-tight">{article.title}</h1>

      {article.excerpt && (
        <p className="text-lg text-white/50 leading-relaxed mb-6 border-l-2 border-brand-500 pl-4">
          {article.excerpt}
        </p>
      )}

      <div
        className="prose prose-invert max-w-none"
        dangerouslySetInnerHTML={{ __html: safeContent }}
      />
    </PageEnter>
  );
}
