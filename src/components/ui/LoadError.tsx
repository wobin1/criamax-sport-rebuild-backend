"use client";

import { useRouter } from "next/navigation";
import { AlertCircle, RefreshCw } from "lucide-react";

interface LoadErrorProps {
  title?: string;
  message?: string;
  /** Optional custom retry; defaults to router.refresh() */
  onRetry?: () => void;
}

export default function LoadError({
  title = "Couldn't load this page",
  message = "Something went wrong while fetching data. Please try again.",
  onRetry,
}: LoadErrorProps) {
  const router = useRouter();

  return (
    <div className="card text-center py-20 px-8 flex flex-col items-center gap-5">
      <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center">
        <AlertCircle size={28} className="text-red-400/80" />
      </div>
      <div className="max-w-sm">
        <p className="text-base font-semibold text-white/70 mb-2">{title}</p>
        <p className="text-sm text-white/35 leading-relaxed">{message}</p>
      </div>
      <button
        type="button"
        onClick={() => (onRetry ? onRetry() : router.refresh())}
        className="btn-secondary mt-1 inline-flex items-center gap-2"
      >
        <RefreshCw size={15} />
        Try again
      </button>
    </div>
  );
}
