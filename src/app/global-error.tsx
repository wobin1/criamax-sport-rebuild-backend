"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en-NG">
      <body className="bg-dark-900 text-white">
        <div className="min-h-screen flex items-center justify-center px-4">
          <div className="max-w-md text-center space-y-4">
            <h1 className="text-2xl font-bold">Crimax Sports hit a problem</h1>
            <p className="text-sm text-white/50">
              {error.message || "Please reload and try again."}
            </p>
            <button
              onClick={reset}
              className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-medium"
            >
              Reload
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
