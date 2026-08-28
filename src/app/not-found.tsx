import type { Metadata } from "next";
import Link from "next/link";
import { PageEnter } from "@/components/ui/ScrollReveal";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <div className="min-h-[50vh] flex items-center justify-center px-4">
      <PageEnter className="max-w-md text-center space-y-4">
        <h1 className="text-2xl font-bold text-white">Page not found</h1>
        <p className="text-sm text-white/50">
          The page you requested does not exist or has been moved.
        </p>
        <Link href="/" className="btn-primary inline-flex">
          Back to home
        </Link>
      </PageEnter>
    </div>
  );
}
