"use client";

import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { PAGE_SIZE } from "@/lib/api";

interface PaginationProps {
  total: number;
  limit?: number;
  offset: number;
  /** Client-side page change handler */
  onPageChange?: (offset: number) => void;
  /** Base path for server-rendered pages (e.g. "/clubs" or "/clubs/abc") */
  basePath?: string;
  className?: string;
}

function pageHref(basePath: string, page: number) {
  if (page <= 1) return basePath;
  const sep = basePath.includes("?") ? "&" : "?";
  return `${basePath}${sep}page=${page}`;
}

export default function Pagination({
  total,
  limit = PAGE_SIZE,
  offset,
  onPageChange,
  basePath,
  className,
}: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const currentPage = Math.min(totalPages, Math.floor(offset / limit) + 1);

  if (total <= limit) return null;

  const prevOffset = Math.max(0, offset - limit);
  const nextOffset = offset + limit;
  const canPrev = currentPage > 1;
  const canNext = currentPage < totalPages;

  const from = total === 0 ? 0 : offset + 1;
  const to = Math.min(offset + limit, total);

  const prevClass = cn(
    "inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors",
    canPrev
      ? "text-white/70 hover:text-white hover:bg-white/10"
      : "text-white/20 cursor-not-allowed"
  );
  const nextClass = cn(
    "inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors",
    canNext
      ? "text-white/70 hover:text-white hover:bg-white/10"
      : "text-white/20 cursor-not-allowed"
  );

  return (
    <nav
      className={cn(
        "flex flex-col sm:flex-row items-center justify-between gap-3 pt-6",
        className
      )}
      aria-label="Pagination"
    >
      <p className="text-xs text-white/40">
        Showing {from}–{to} of {total}
      </p>
      <div className="flex items-center gap-1">
        {basePath ? (
          canPrev ? (
            <Link href={pageHref(basePath, currentPage - 1)} className={prevClass}>
              <ChevronLeft size={16} /> Previous
            </Link>
          ) : (
            <span className={prevClass}>
              <ChevronLeft size={16} /> Previous
            </span>
          )
        ) : (
          <button
            type="button"
            disabled={!canPrev}
            onClick={() => onPageChange?.(prevOffset)}
            className={prevClass}
          >
            <ChevronLeft size={16} /> Previous
          </button>
        )}

        <span className="px-3 py-1.5 text-sm text-white/50 tabular-nums">
          {currentPage} / {totalPages}
        </span>

        {basePath ? (
          canNext ? (
            <Link href={pageHref(basePath, currentPage + 1)} className={nextClass}>
              Next <ChevronRight size={16} />
            </Link>
          ) : (
            <span className={nextClass}>
              Next <ChevronRight size={16} />
            </span>
          )
        ) : (
          <button
            type="button"
            disabled={!canNext}
            onClick={() => onPageChange?.(nextOffset)}
            className={nextClass}
          >
            Next <ChevronRight size={16} />
          </button>
        )}
      </div>
    </nav>
  );
}
