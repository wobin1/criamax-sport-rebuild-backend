"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Save, Eye, EyeOff, ImageIcon, X, Loader2 } from "lucide-react";
import { news as newsApi, media as mediaApi } from "@/lib/api";
import type { NewsArticle } from "@/types";
import RichEditor from "@/components/admin/RichEditor";
import Toast from "@/components/ui/Toast";

export default function EditArticlePage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [article, setArticle] = useState<NewsArticle | null>(null);
  const [form, setForm] = useState({
    title: "",
    excerpt: "",
    content: "",
    image_url: "",
    is_published: false,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [coverUploading, setCoverUploading] = useState(false);
  const [coverError, setCoverError] = useState("");
  const coverInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    async function load() {
      try {
        const found = await newsApi.getAdmin(params.id);
        setArticle(found);
        setForm({
          title: found.title,
          excerpt: found.excerpt ?? "",
          content: found.content,
          image_url: found.image_url ?? "",
          is_published: found.is_published,
        });
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [params.id]);

  function set<K extends keyof typeof form>(key: K, val: (typeof form)[K]) {
    setForm((p) => ({ ...p, [key]: val }));
  }

  async function handleCoverUpload(file: File) {
    setCoverError("");
    setCoverUploading(true);
    try {
      const { url } = await mediaApi.upload(file);
      set("image_url", url);
    } catch (e: any) {
      setCoverError(e.message ?? "Upload failed");
    } finally {
      setCoverUploading(false);
      if (coverInputRef.current) coverInputRef.current.value = "";
    }
  }

  async function save(publish?: boolean) {
    if (!form.title.trim() || !article) return;
    setSaving(true);
    setError("");
    try {
      const data = { ...form };
      if (publish !== undefined) data.is_published = publish;
      await newsApi.update(article.id, data);
      router.push("/admin/news");
    } catch (e: any) {
      setError(e.message ?? "Failed to save");
    } finally {
      setSaving(false);
    }
  }

  const wordCount = form.content.replace(/<[^>]*>/g, " ").trim().split(/\s+/).filter(Boolean).length;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-60">
        <Loader2 size={24} className="animate-spin text-brand-400" />
      </div>
    );
  }

  if (!article) {
    return (
      <div className="flex flex-col items-center justify-center h-60 text-white/40 gap-3">
        <p>Article not found.</p>
        <Link href="/admin/news" className="text-brand-400 hover:underline text-sm">← Back to News</Link>
      </div>
    );
  }

  return (
    <>
    <div className="animate-fade-in pb-20">
      {/* ── Top bar ─────────────────────────────────────────────── */}
      <div className="flex items-center justify-between mb-8 sticky top-0 z-10 bg-dark-800/80 backdrop-blur-sm py-3 -mx-5 px-5 border-b border-white/5">
        <Link
          href="/admin/news"
          className="inline-flex items-center gap-2 text-sm text-white/40 hover:text-white transition-colors"
        >
          <ArrowLeft size={14} /> News
        </Link>

        <div className="flex items-center gap-3">
          {error && <p className="text-red-400 text-xs">{error}</p>}
          <span className="text-xs text-white/25 hidden sm:block">
            {wordCount} word{wordCount !== 1 ? "s" : ""}
          </span>
          <button
            onClick={() => save(undefined)}
            disabled={saving || !form.title.trim()}
            className="btn-secondary text-sm py-2 px-4"
          >
            <Save size={13} />
            {saving ? "Saving…" : "Save"}
          </button>
          {form.is_published ? (
            <button
              onClick={() => save(false)}
              disabled={saving}
              className="btn-secondary text-sm py-2 px-4"
            >
              <EyeOff size={13} /> Unpublish
            </button>
          ) : (
            <button
              onClick={() => save(true)}
              disabled={saving || !form.title.trim()}
              className="btn-primary text-sm py-2 px-4"
            >
              <Eye size={13} /> Publish
            </button>
          )}
        </div>
      </div>

      {/* ── Body ────────────────────────────────────────────────── */}
      <div className="max-w-3xl mx-auto space-y-5">

        {/* Cover image */}
        {form.image_url ? (
          <div className="relative w-full h-52 rounded-2xl overflow-hidden bg-dark-700 group">
            <img src={form.image_url} alt="Cover" className="w-full h-full object-cover" />
            <button
              type="button"
              onClick={() => set("image_url", "")}
              className="absolute top-3 right-3 p-1.5 rounded-lg bg-black/60 text-white/60 hover:text-white opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <X size={14} />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <button
              type="button"
              disabled={coverUploading}
              onClick={() => coverInputRef.current?.click()}
              className="flex items-center gap-2 text-sm text-white/25 hover:text-white/50 transition-colors disabled:opacity-40"
            >
              {coverUploading ? <Loader2 size={14} className="animate-spin" /> : <ImageIcon size={14} />}
              {coverUploading ? "Uploading…" : "Add cover image"}
            </button>
            <input
              ref={coverInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => { const f = e.target.files?.[0]; if (f) handleCoverUpload(f); }}
            />
          </div>
        )}

        {/* Title */}
        <textarea
          value={form.title}
          onChange={(e) => set("title", e.target.value)}
          placeholder="Article title"
          rows={2}
          className="w-full bg-transparent text-4xl font-bold text-white placeholder-white/15 resize-none focus:outline-none leading-snug"
        />

        {/* Excerpt / subtitle */}
        <textarea
          value={form.excerpt}
          onChange={(e) => set("excerpt", e.target.value)}
          placeholder="Add a subtitle or short excerpt…"
          rows={2}
          className="w-full bg-transparent text-xl text-white/45 placeholder-white/15 resize-none focus:outline-none leading-relaxed"
        />

        <div className="border-t border-white/10" />

        {/* Rich text body — only mounted after data is loaded */}
        <RichEditor
          key={article.id}
          value={form.content}
          onChange={(html) => set("content", html)}
        />
      </div>
    </div>
    <Toast message={coverError} onClose={() => setCoverError("")} />
    </>
  );
}
