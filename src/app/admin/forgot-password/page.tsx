"use client";

import { useState } from "react";
import Link from "next/link";
import { Zap } from "lucide-react";
import { forgotPassword } from "@/lib/auth";
import { PageEnter } from "@/components/ui/ScrollReveal";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await forgotPassword(email);
      setMessage(res.message);
    } catch {
      setMessage(
        "If an account exists for that email, a reset link is on its way."
      );
    } finally {
      setSent(true);
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-dark-900 px-4">
      <PageEnter className="w-full max-w-sm">
        <div className="flex items-center justify-center gap-2.5 mb-8">
          <div className="w-10 h-10 rounded-xl bg-brand-600 flex items-center justify-center">
            <Zap size={20} className="text-white" />
          </div>
          <span className="font-display text-2xl tracking-wider text-white uppercase">
            Crimax Admin
          </span>
        </div>

        <div className="card">
          {sent ? (
            <div className="text-center">
              <h1 className="text-xl font-bold text-white mb-2">Check your email</h1>
              <p className="text-sm text-white/50 mb-6">{message}</p>
              <Link href="/admin/login" className="btn-primary w-full justify-center py-3">
                Back to sign in
              </Link>
            </div>
          ) : (
            <>
              <h1 className="text-xl font-bold text-white mb-2">Forgot password?</h1>
              <p className="text-sm text-white/40 mb-6">
                Enter your email and we&apos;ll send a reset link.
              </p>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="label">Email</label>
                  <input
                    type="email"
                    className="input"
                    placeholder="admin@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoComplete="email"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary w-full justify-center py-3 mt-2"
                >
                  {loading ? (
                    <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  ) : (
                    "Send reset link"
                  )}
                </button>
              </form>
              <p className="mt-6 text-center text-sm text-white/40">
                Remembered it?{" "}
                <Link
                  href="/admin/login"
                  className="text-brand-400 hover:text-brand-300 transition-colors"
                >
                  Sign in
                </Link>
              </p>
            </>
          )}
        </div>
      </PageEnter>
    </div>
  );
}
