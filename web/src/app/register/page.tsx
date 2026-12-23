"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api, setSession } from '@/lib/api';
import type { AuthResponse } from "@/lib/types";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    companyName: "", slug: "", firstName: "", lastName: "", email: "", password: "", planCode: "free",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function set(key: string, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
    if (key === "companyName" && !form.slug) {
      const slug = value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
      setForm((f) => ({ ...f, companyName: value, slug }));
    }
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await api<AuthResponse>("/auth/register", {
        method: "POST",
        body: JSON.stringify(form),
      });
      setSession(res.accessToken, res.refreshToken);
      localStorage.setItem("humenex_user", JSON.stringify(res.user));
      localStorage.setItem("humenex_tenant", JSON.stringify(res.tenant));
      router.push("/app");
    } catch (err: any) {
      setError(err.message || "Could not create workspace");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen brand-gradient flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-2xl">
        <Link href="/" className="flex items-center gap-3 mb-8 justify-center">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--brand)] text-white font-bold">H</div>
          <span className="text-xl font-semibold">Humenex</span>
        </Link>
        <div className="card p-8">
          <h1 className="text-2xl font-semibold tracking-tight">Create your workspace</h1>
          <p className="text-[var(--muted)] mt-2 mb-6">Set up Humenex for your team in a few moments.</p>
          {error && <div className="mb-4 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">{error}</div>}
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="label">Company name</label>
                <input className="input" value={form.companyName} onChange={(e) => set("companyName", e.target.value)} placeholder="Acme Inc." required />
              </div>
              <div>
                <label className="label">Workspace slug</label>
                <input className="input" value={form.slug} onChange={(e) => set("slug", e.target.value)} placeholder="acme-inc" required />
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="label">First name</label>
                <input className="input" value={form.firstName} onChange={(e) => set("firstName", e.target.value)} required />
              </div>
              <div>
                <label className="label">Last name</label>
                <input className="input" value={form.lastName} onChange={(e) => set("lastName", e.target.value)} required />
              </div>
            </div>
            <div>
              <label className="label">Work email</label>
              <input className="input" type="email" value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="you@company.com" required />
            </div>
            <div>
              <label className="label">Password</label>
              <input className="input" type="password" value={form.password} onChange={(e) => set("password", e.target.value)} placeholder="At least 8 characters" minLength={8} required />
            </div>
            <div>
              <label className="label">Plan</label>
              <select className="input" value={form.planCode} onChange={(e) => set("planCode", e.target.value)}>
                <option value="free">Free — up to 5 seats</option>
                <option value="starter">Starter — Hiring + People Ops</option>
                <option value="pro">Pro — All modules</option>
                <option value="enterprise">Enterprise — Custom</option>
              </select>
            </div>
            <button className="btn btn-primary w-full" disabled={loading}>{loading ? "Creating workspace..." : "Create workspace"}</button>
          </form>
          <p className="mt-6 text-sm text-[var(--muted)] text-center">
            Already have a workspace? <Link href="/login" className="text-[var(--brand)] font-semibold">Sign in</Link>
          </p>
        </div>
      </div>
    </main>
  );
}

