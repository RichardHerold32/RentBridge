"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isRegistered = searchParams.get("registered") === "true";

  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Login failed");
        return;
      }

      const role = data.user?.role;
      if (role === "OWNER") {
        router.push("/dashboard/owner");
      } else {
        router.push("/dashboard/tenant");
      }
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (role: "OWNER" | "TENANT") => {
    setError("");
    setDemoLoading(role);

    try {
      // First ensure the demo database is seeded
      await fetch("/api/seed", { method: "POST" });

      const email = role === "OWNER" ? "owner@rentbridge.com" : "tenant@rentbridge.com";
      const password = "password123";

      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Demo login failed");
        return;
      }

      if (role === "OWNER") {
        router.push("/dashboard/owner");
      } else {
        router.push("/dashboard/tenant");
      }
      router.refresh();
    } catch {
      setError("Failed to initialize demo account. Please try again.");
    } finally {
      setDemoLoading(null);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-10">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="mb-6 text-center">
          <Link href="/" className="text-2xl font-bold text-indigo-600">
            RentBridge
          </Link>
          <p className="mt-1 text-sm text-gray-500">Sign in to your dashboard</p>
        </div>

        {isRegistered && (
          <div className="mb-4 rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-800 text-center font-medium">
            Account created successfully! Please sign in with your credentials.
          </div>
        )}

        <div className="rounded-2xl bg-white p-8 shadow-sm border border-gray-100">
          {/* Quick Demo Logins */}
          <div className="mb-6 rounded-xl bg-slate-50 border border-slate-200/80 p-3.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
              ⚡ 1-Click Demo Logins
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={Boolean(demoLoading)}
                onClick={() => handleDemoLogin("OWNER")}
                className="flex items-center justify-center gap-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 border border-indigo-200/80 py-2 text-xs font-semibold text-indigo-700 transition disabled:opacity-50"
              >
                {demoLoading === "OWNER" ? "Signing in..." : "Demo Owner 🏠"}
              </button>
              <button
                type="button"
                disabled={Boolean(demoLoading)}
                onClick={() => handleDemoLogin("TENANT")}
                className="flex items-center justify-center gap-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200/80 py-2 text-xs font-semibold text-emerald-700 transition disabled:opacity-50"
              >
                {demoLoading === "TENANT" ? "Signing in..." : "Demo Tenant 🔑"}
              </button>
            </div>
          </div>

          <div className="relative mb-6 text-center">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200" />
            </div>
            <span className="relative bg-white px-3 text-xs text-gray-400 font-medium">
              Or sign in with email
            </span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email address
              </label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                className="w-full rounded-lg border border-gray-200 px-3.5 py-2 text-sm text-gray-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Password
              </label>
              <input
                type="password"
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="••••••••"
                className="w-full rounded-lg border border-gray-200 px-3.5 py-2 text-sm text-gray-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition"
              />
            </div>

            {error && (
              <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600 border border-red-100">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading || Boolean(demoLoading)}
              className="w-full rounded-lg bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 transition-colors shadow-sm"
            >
              {loading ? "Signing in…" : "Sign in"}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-gray-500">
            Don&apos;t have an account?{" "}
            <Link href="/signup" className="font-medium text-indigo-600 hover:underline">
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center">Loading...</div>}>
      <LoginForm />
    </Suspense>
  );
}

