import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";

export interface AdminDetailAction {
  label: string;
  href: string;
  variant?: "primary" | "secondary";
}

interface Props {
  backHref: string;
  backLabel: string;
  title?: string;
  actions?: AdminDetailAction[];
  children: React.ReactNode;
}

export default function AdminDetailChrome({
  backHref,
  backLabel,
  title,
  actions = [],
  children,
}: Props) {
  return (
    <div className="animate-fade-in space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-dark-800/80 px-4 py-3">
        <div className="min-w-0">
          <Link
            href={backHref}
            className="inline-flex items-center gap-1.5 text-sm text-white/40 hover:text-white/75 transition-colors"
          >
            <ArrowLeft size={14} />
            {backLabel}
          </Link>
          {title && (
            <p className="mt-1 truncate text-sm font-semibold text-white/70">{title}</p>
          )}
        </div>
        {actions.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {actions.map((a) => (
              <Link
                key={a.href + a.label}
                href={a.href}
                className={cn(
                  a.variant === "primary" ? "btn-primary" : "btn-secondary",
                  "text-sm px-3.5 py-2"
                )}
              >
                {a.label}
              </Link>
            ))}
          </div>
        )}
      </div>
      {children}
    </div>
  );
}
