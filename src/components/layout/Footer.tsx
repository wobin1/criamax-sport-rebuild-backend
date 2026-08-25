"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Facebook, Instagram, Zap } from "lucide-react";

export default function Footer() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;

  return (
    <footer className="border-t border-white/5 bg-dark-800 mt-16 w-full overflow-x-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-10">
          <div className="min-w-0 sm:col-span-2 md:col-span-1">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center flex-shrink-0">
                <Zap size={16} className="text-white" />
              </div>
              <span className="font-display text-xl tracking-wider text-white uppercase">
                Crimax Sports
              </span>
            </div>
            <p className="text-sm text-white/40 leading-relaxed">
              Nigeria&apos;s premier grassroots football tournament in Kaduna — setting
              new standards in competitive local football.
            </p>
          </div>

          <div className="min-w-0">
            <h4 className="text-sm font-semibold text-white/70 uppercase tracking-widest mb-4">
              Quick Links
            </h4>
            <ul className="space-y-2">
              {[
                ["Fixtures", "/fixtures"],
                ["Results", "/results"],
                ["League Table", "/table"],
                ["Clubs", "/clubs"],
                ["News", "/news"],
                ["About", "/about"],
              ].map(([label, href]) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="text-sm text-white/40 hover:text-white transition-colors"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="min-w-0">
            <h4 className="text-sm font-semibold text-white/70 uppercase tracking-widest mb-4">
              Contact
            </h4>
            <ul className="space-y-2 text-sm text-white/40">
              <li className="break-all">sports@crimax.ng</li>
              <li>+234 814 416 9123</li>
            </ul>
            <div className="flex items-center gap-3 mt-5">
              <a
                href="https://www.facebook.com/profile.php?id=61583523904121"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-xl bg-white/5 hover:bg-brand-600/20 flex items-center justify-center text-white/40 hover:text-brand-400 transition-colors"
                aria-label="Facebook"
              >
                <Facebook size={16} />
              </a>
              <a
                href="https://www.instagram.com/crimax_sports1/"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-xl bg-white/5 hover:bg-brand-600/20 flex items-center justify-center text-white/40 hover:text-brand-400 transition-colors"
                aria-label="Instagram"
              >
                <Instagram size={16} />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/5 text-center text-xs text-white/20">
          © {new Date().getFullYear()} Crimax Sports. All Rights Reserved.
        </div>
      </div>
    </footer>
  );
}
