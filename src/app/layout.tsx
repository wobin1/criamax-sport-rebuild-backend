import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Providers from "@/components/Providers";
import JsonLd from "@/components/seo/JsonLd";
import {
  getSiteUrl,
  HTML_LANG,
  OG_LOCALE,
  organizationJsonLd,
  SITE_DESCRIPTION,
  SITE_NAME,
  webSiteJsonLd,
} from "@/lib/seo";

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: SITE_NAME,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  authors: [{ name: SITE_NAME, url: getSiteUrl() }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  category: "sports",
  keywords: [
    "Crimax Sports",
    "Kaduna football",
    "Nigeria grassroots football",
    "live scores",
    "fixtures",
    "league table",
  ],
  openGraph: {
    siteName: SITE_NAME,
    type: "website",
    locale: OG_LOCALE,
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang={HTML_LANG} className="scroll-smooth">
      <body className="min-h-screen flex flex-col bg-dark-900 w-full overflow-x-hidden">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-[100] focus:rounded-lg focus:bg-brand-600 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        >
          Skip to content
        </a>
        <JsonLd data={organizationJsonLd()} />
        <JsonLd data={webSiteJsonLd()} />
        <Providers>
          <Navbar />
          <main id="main-content" className="flex-1 w-full min-w-0 min-h-0">
            {children}
          </main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
