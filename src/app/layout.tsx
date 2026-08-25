import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Providers from "@/components/Providers";

export const metadata: Metadata = {
  title: {
    default: "Crimax Sports",
    template: "%s | Crimax Sports",
  },
  description:
    "Nigeria's premier grassroots football tournament in Kaduna. Live scores, fixtures, results, and league tables.",
  openGraph: {
    siteName: "Crimax Sports",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="min-h-screen flex flex-col bg-dark-900 w-full overflow-x-hidden">
        <Providers>
          <Navbar />
          <main className="flex-1 w-full min-w-0 min-h-0">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
