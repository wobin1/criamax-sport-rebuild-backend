"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard, Shield, Users, Trophy, Calendar,
  Newspaper, Radio, LogOut, Zap, LayoutGrid, UserCog,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { logout } from "@/lib/auth";
import { canManageAccounts } from "@/lib/roles";
import type { User } from "@/types";

const LINKS = [
  { href: "/admin/dashboard",    icon: LayoutDashboard, label: "Dashboard" },
  { href: "/admin/tournaments",  icon: Trophy,          label: "Tournaments" },
  { href: "/admin/clubs",        icon: Shield,          label: "Clubs" },
  { href: "/admin/players",      icon: Users,           label: "Players" },
  { href: "/admin/fixtures",     icon: Calendar,        label: "Fixtures" },
  { href: "/admin/lineups",      icon: LayoutGrid,      label: "Lineups" },
  { href: "/admin/news",         icon: Newspaper,       label: "News" },
  { href: "/admin/live-entry",   icon: Radio,           label: "Live Entry" },
  { href: "/admin/accounts",     icon: UserCog,         label: "Accounts", accountsOnly: true },
];

/** Compact bar for < lg — covers the most-used admin surfaces */
const MOBILE_LINKS = [
  LINKS[0], // Dashboard
  LINKS[4], // Fixtures
  LINKS[5], // Lineups
  LINKS[2], // Clubs
  LINKS[7], // Live Entry
];

export default function AdminSidebar({ user }: { user?: User | null }) {
  const pathname = usePathname();
  const router = useRouter();
  const showAccounts = canManageAccounts(user?.role);

  const visibleLinks = LINKS.filter(
    (l) => !("accountsOnly" in l && l.accountsOnly) || showAccounts
  );

  async function handleLogout() {
    await logout();
    router.replace("/admin/login");
  }

  return (
    <>
      {/* Desktop / large tablet sidebar */}
      <aside className="hidden lg:flex flex-col w-60 border-r border-white/5 bg-dark-800 py-6 shrink-0">
        <div className="px-5 mb-8">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-brand-600 flex items-center justify-center">
              <Zap size={14} className="text-white" />
            </div>
            <span className="text-sm font-bold text-white">Crimax Admin</span>
          </Link>
        </div>

        <nav className="flex-1 px-3 space-y-0.5">
          {visibleLinks.map(({ href, icon: Icon, label }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors",
                pathname.startsWith(href)
                  ? "bg-brand-600/20 text-brand-400"
                  : "text-white/50 hover:text-white hover:bg-white/5"
              )}
            >
              <Icon size={17} />
              {label}
            </Link>
          ))}
        </nav>

        <div className="px-3 mt-4">
          {user && (
            <p className="px-3 mb-2 text-xs text-white/30 truncate">
              {user.full_name}
            </p>
          )}
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2.5 w-full rounded-xl text-sm font-medium text-white/40 hover:text-red-400 hover:bg-red-400/10 transition-colors"
          >
            <LogOut size={17} />
            Logout
          </button>
        </div>
      </aside>

      {/* Mobile / tablet bottom nav */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-dark-800/95 backdrop-blur-md border-t border-white/5 flex items-center justify-around px-1 py-2 safe-area-pb">
        {MOBILE_LINKS.map(({ href, icon: Icon, label }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex flex-col items-center gap-1 px-2 py-1.5 rounded-xl transition-colors min-w-0",
              pathname.startsWith(href) ? "text-brand-400" : "text-white/30"
            )}
          >
            <Icon size={20} />
            <span className="text-[10px] truncate max-w-[4.5rem]">{label}</span>
          </Link>
        ))}
      </div>
    </>
  );
}
