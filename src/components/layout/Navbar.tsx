"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X, Zap, Lock, LogOut, LayoutDashboard } from "lucide-react";
import { cn } from "@/lib/utils";
import { isLoggedIn, logout } from "@/lib/auth";
import { EASE } from "@/components/ui/ScrollReveal";

const NAV_LINKS = [
  { href: "/fixtures", label: "Fixtures" },
  { href: "/results", label: "Results" },
  { href: "/table", label: "Table" },
  { href: "/live", label: "Live", live: true },
  { href: "/clubs", label: "Clubs" },
  { href: "/news", label: "News" },
  { href: "/about", label: "About" },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [adminLoggedIn, setAdminLoggedIn] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    setAdminLoggedIn(isLoggedIn());
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  async function handleLogout() {
    await logout();
    setAdminLoggedIn(false);
    setOpen(false);
    router.replace("/admin/login");
  }

  return (
    <header
      className={cn(
        "sticky top-0 z-50 bg-dark-900/80 backdrop-blur-xl border-b border-white/5 w-full transition-[box-shadow,background-color] duration-300",
        scrolled && "bg-dark-900/92 shadow-[0_12px_40px_rgba(0,0,0,0.35)]"
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="flex items-center justify-between h-16 gap-3 min-w-0">
          <Link href="/" className="flex items-center gap-2.5 min-w-0" onClick={() => setOpen(false)}>
            <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center flex-shrink-0">
              <Zap size={16} className="text-white" />
            </div>
            <span className="font-display text-lg sm:text-xl tracking-wider text-white uppercase truncate">
              Crimax Sports
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "relative px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-200",
                  pathname === link.href
                    ? "text-white bg-brand-600/20"
                    : "text-white/60 hover:text-white hover:bg-white/5"
                )}
              >
                {link.live && (
                  <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                )}
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {adminLoggedIn ? (
              <>
                <Link
                  href="/admin/dashboard"
                  className={cn(
                    "hidden md:flex items-center gap-2 px-3 h-8 rounded-lg text-sm font-medium transition-colors",
                    pathname.startsWith("/admin")
                      ? "text-white bg-brand-600/20"
                      : "text-white/50 hover:text-white hover:bg-white/5"
                  )}
                >
                  <LayoutDashboard size={14} />
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="hidden md:flex items-center gap-2 px-3 h-8 rounded-lg text-sm font-medium text-white/50 hover:text-red-400 hover:bg-red-400/10 transition-colors"
                  title="Logout"
                >
                  <LogOut size={14} />
                  Logout
                </button>
              </>
            ) : (
              <Link
                href="/admin/login"
                className="hidden md:flex items-center justify-center w-8 h-8 rounded-lg text-white/30 hover:text-white/60 hover:bg-white/5 transition-colors"
                title="Admin"
              >
                <Lock size={14} />
              </Link>
            )}
            <button
              className="md:hidden p-2 rounded-lg text-white/60 hover:text-white hover:bg-white/5"
              onClick={() => setOpen(!open)}
              aria-label="Toggle menu"
            >
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: EASE }}
            className="md:hidden overflow-hidden border-t border-white/5 bg-dark-800"
          >
            <nav className="flex flex-col px-4 py-3 gap-1">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium transition-colors",
                    pathname === link.href
                      ? "text-white bg-brand-600/20"
                      : "text-white/60 hover:text-white hover:bg-white/5"
                  )}
                >
                  {link.live && (
                    <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                  )}
                  {link.label}
                </Link>
              ))}
              {adminLoggedIn ? (
                <>
                  <Link
                    href="/admin/dashboard"
                    onClick={() => setOpen(false)}
                    className={cn(
                      "flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium transition-colors",
                      pathname.startsWith("/admin")
                        ? "text-white bg-brand-600/20"
                        : "text-white/60 hover:text-white hover:bg-white/5"
                    )}
                  >
                    <LayoutDashboard size={14} />
                    Dashboard
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium text-white/40 hover:text-red-400 hover:bg-red-400/10 transition-colors"
                  >
                    <LogOut size={14} />
                    Logout
                  </button>
                </>
              ) : (
                <Link
                  href="/admin/login"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium text-white/30 hover:text-white/50 hover:bg-white/5 transition-colors"
                >
                  <Lock size={14} />
                  Admin
                </Link>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
