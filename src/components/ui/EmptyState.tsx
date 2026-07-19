import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ArrowRight } from "lucide-react";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  message: string;
  action?: { label: string; href: string };
  size?: "default" | "sm";
}

export default function EmptyState({
  icon: Icon,
  title,
  message,
  action,
  size = "default",
}: EmptyStateProps) {
  if (size === "sm") {
    return (
      <div className="card text-center py-14 px-6 flex flex-col items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center">
          <Icon size={18} className="text-white/20" />
        </div>
        <div>
          <p className="text-sm font-medium text-white/40">{title}</p>
          <p className="text-xs text-white/25 mt-1">{message}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card text-center py-20 px-8 flex flex-col items-center gap-5">
      <div className="w-16 h-16 rounded-2xl bg-brand-600/10 border border-brand-500/15 flex items-center justify-center">
        <Icon size={28} className="text-brand-400/60" />
      </div>
      <div className="max-w-sm">
        <p className="text-base font-semibold text-white/70 mb-2">{title}</p>
        <p className="text-sm text-white/35 leading-relaxed">{message}</p>
      </div>
      {action && (
        <Link
          href={action.href}
          className="btn-secondary mt-1 inline-flex items-center gap-2"
        >
          {action.label} <ArrowRight size={15} />
        </Link>
      )}
    </div>
  );
}
