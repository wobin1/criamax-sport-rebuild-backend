"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { news as newsApi, PAGE_SIZE, errorMessage } from "@/lib/api";
import type { NewsArticle } from "@/types";
import { Plus, Trash2, Pencil, Eye, EyeOff, Newspaper, FileText } from "lucide-react";
import ConfirmModal from "@/components/ui/ConfirmModal";
import EmptyState from "@/components/ui/EmptyState";
import Pagination from "@/components/ui/Pagination";
import { useToast } from "@/components/ui/ToastProvider";
import { formatDate } from "@/lib/utils";

export default function AdminNewsPage() {
  const router = useRouter();
  const { error: toastError, success: toastSuccess } = useToast();
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [deleteTarget, setDeleteTarget] = useState<NewsArticle | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const load = useCallback(async (pageOffset = 0) => {
    setLoading(true);
    setLoadError("");
    try {
      const page = await newsApi.listAdmin(PAGE_SIZE, pageOffset);
      setArticles(page.items);
      setTotal(page.total);
      setOffset(page.offset);
    } catch (e: unknown) {
      setLoadError(errorMessage(e, "Could not load articles"));
      setArticles([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(0); }, [load]);

  async function handleDelete() {
    if (!deleteTarget) return;
    try {
      await newsApi.delete(deleteTarget.id);
      setDeleteTarget(null);
      const nextOffset = articles.length === 1 && offset > 0 ? Math.max(0, offset - PAGE_SIZE) : offset;
      await load(nextOffset);
      toastSuccess("Article deleted");
    } catch (e: unknown) {
      toastError(errorMessage(e, "Could not delete article"));
      setDeleteTarget(null);
    }
  }

  async function togglePublish(a: NewsArticle) {
    try {
      await newsApi.update(a.id, { is_published: !a.is_published });
      await load(offset);
    } catch (e: unknown) {
      toastError(errorMessage(e, "Could not update publish status"));
    }
  }

  return (
    <>
      {deleteTarget && (
        <ConfirmModal
          title="Delete Article"
          message={`Are you sure you want to delete "${deleteTarget.title}"? This cannot be undone.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">News</h1>
            <p className="text-sm text-white/40 mt-1">{total} article{total !== 1 ? "s" : ""}</p>
          </div>
          <button onClick={() => router.push("/admin/news/new")} className="btn-primary">
            <Plus size={16} /> New Article
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-40">
            <div className="w-7 h-7 rounded-full border-2 border-brand-500 border-t-transparent animate-spin" />
          </div>
        ) : loadError ? (
          <div className="card text-center py-14 px-6 space-y-3">
            <p className="text-sm text-red-400">{loadError}</p>
            <button type="button" onClick={() => load(offset)} className="btn-secondary">
              Try again
            </button>
          </div>
        ) : articles.length === 0 ? (
          <EmptyState
            icon={Newspaper}
            title="No Articles Yet"
            message="Write your first article to start publishing tournament news and match reports."
            size="sm"
          />
        ) : (
          <>
            <div className="card overflow-hidden p-0">
              {articles.map((a, i) => (
                <div
                  key={a.id}
                  className={`flex items-center gap-4 px-5 py-4 ${i < articles.length - 1 ? "border-b border-white/5" : ""}`}
                >
                  {a.image_url ? (
                    <img src={a.image_url} alt="" className="w-10 h-10 rounded-lg object-cover flex-shrink-0 bg-dark-600" />
                  ) : (
                    <Newspaper size={16} className="text-brand-400 flex-shrink-0" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">{a.title}</p>
                    <p className="text-xs text-white/30 truncate">
                      {a.excerpt ?? (a.published_at ? formatDate(a.published_at) : "Draft")}
                    </p>
                  </div>
                  <span className={`badge text-xs flex-shrink-0 ${a.is_published ? "text-green-400 bg-green-400/10" : "text-white/30 bg-white/5"}`}>
                    {a.is_published ? "Live" : "Draft"}
                  </span>
                  <button
                    onClick={() => router.push(`/admin/news/${a.id}`)}
                    className="p-1.5 rounded-lg text-white/30 hover:text-brand-400 hover:bg-brand-400/10 transition-colors flex-shrink-0"
                    title="Preview"
                  >
                    <FileText size={14} />
                  </button>
                  <button
                    onClick={() => togglePublish(a)}
                    className="p-1.5 rounded-lg text-white/30 hover:text-brand-400 hover:bg-brand-400/10 transition-colors flex-shrink-0"
                    title={a.is_published ? "Unpublish" : "Publish"}
                  >
                    {a.is_published ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                  <button
                    onClick={() => router.push(`/admin/news/${a.id}/edit`)}
                    className="p-1.5 rounded-lg text-white/30 hover:text-brand-400 hover:bg-brand-400/10 transition-colors flex-shrink-0"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    onClick={() => setDeleteTarget(a)}
                    className="p-1.5 rounded-lg text-white/30 hover:text-red-400 hover:bg-red-400/10 transition-colors flex-shrink-0"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
            <Pagination
              total={total}
              limit={PAGE_SIZE}
              offset={offset}
              onPageChange={(next) => load(next)}
            />
          </>
        )}
      </div>
    </>
  );
}
