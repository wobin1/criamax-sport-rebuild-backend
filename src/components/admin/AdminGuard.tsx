"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { auth } from "@/lib/api";
import { clearTokens, isLoggedIn } from "@/lib/auth";
import type { User } from "@/types";
import AdminSidebar from "./AdminSidebar";

const PUBLIC_ADMIN_PATHS = new Set(["/admin/login", "/admin/accept-invite"]);

export default function AdminGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [checked, setChecked] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const isPublic = PUBLIC_ADMIN_PATHS.has(pathname);

  useEffect(() => {
    let cancelled = false;

    async function gate() {
      if (isPublic) {
        setChecked(true);
        setUser(null);
        return;
      }
      if (!isLoggedIn()) {
        router.replace(`/admin/login?from=${encodeURIComponent(pathname)}`);
        return;
      }
      try {
        const me = await auth.me();
        if (cancelled) return;
        setUser(me);
        setChecked(true);
      } catch {
        clearTokens();
        if (!cancelled) {
          router.replace(`/admin/login?from=${encodeURIComponent(pathname)}`);
        }
      }
    }

    gate();
    return () => {
      cancelled = true;
    };
  }, [pathname, router, isPublic]);

  if (!checked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-dark-900">
        <div className="w-8 h-8 rounded-full border-2 border-brand-500 border-t-transparent animate-spin" />
      </div>
    );
  }

  if (isPublic) {
    return <>{children}</>;
  }

  return (
    <div className="flex min-h-screen bg-dark-900">
      <AdminSidebar user={user} />
      <main className="flex-1 overflow-auto p-4 sm:p-6 lg:p-10 pb-24 lg:pb-10">
        {children}
      </main>
    </div>
  );
}
