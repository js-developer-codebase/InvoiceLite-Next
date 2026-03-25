"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { message?: string } | null;
        setError(data?.message || "Registration failed");
        return;
      }

      router.push("/");
      router.refresh();
    } catch {
      setError("Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/40 p-4 font-sans">
      <div className="w-full max-w-sm bg-card rounded-2xl shadow-soft border-border/50 border p-6">
        <h1 className="text-3xl font-bold tracking-tight text-primary text-center mb-2">Create account</h1>
        <p className="text-muted-foreground text-center mb-6">Get started with InvoiceLite today</p>

        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-2 text-left">
            <label className="block text-sm font-medium text-muted-foreground" htmlFor="name">
              Full Name
            </label>
            <input
              id="name"
              name="name"
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              className="w-full rounded-xl border border-input bg-background h-11 px-3 text-sm"
            />
          </div>

          <div className="space-y-2 text-left">
            <label className="block text-sm font-medium text-muted-foreground" htmlFor="email">
              Email address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              className="w-full rounded-xl border border-input bg-background h-11 px-3 text-sm"
            />
          </div>

          <div className="space-y-2 text-left">
            <label className="block text-sm font-medium text-muted-foreground" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
              className="w-full rounded-xl border border-input bg-background h-11 px-3 text-sm"
            />
          </div>

          {error && (
            <div className="text-sm font-medium text-destructive bg-destructive/10 p-2 rounded text-center">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 rounded-xl bg-primary text-primary-foreground font-medium shadow-soft disabled:opacity-70"
          >
            {loading ? "Creating..." : "Create account"}
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <a href="/login" className="font-semibold text-primary hover:text-primary/80">
            Sign in
          </a>
        </p>
      </div>
    </div>
  );
}

