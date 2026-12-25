"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Users, Briefcase, GraduationCap, Wallet, ArrowRight } from "lucide-react";
import { api, getSession } from "@/lib/api";
import type { Session } from "@/lib/types";

export default function DashboardPage() {
  const [stats, setStats] = useState({ people: 0, jobs: 0, courses: 0, runs: 0 });
  const [session, setSession] = useState<Session | null>(null);

  useEffect(() => {
    async function load() {
      const s = await getSession();
      setSession(s);
      try {
        const [people, jobs, courses, runs] = await Promise.all([
          api<any[]>("/people").catch(() => []),
          api<any[]>("/ats/jobs").catch(() => []),
          api<any[]>("/lms/courses").catch(() => []),
          api<any[]>("/payroll/runs").catch(() => []),
        ]);
        setStats({ people: people.length, jobs: jobs.length, courses: courses.length, runs: runs.length });
      } catch {
        // Keep dashboard resilient; individual pages show detailed errors.
      }
    }
    load();
  }, []);

  const cards = [
    { label: "People", value: stats.people, icon: Users, href: "/app/people", color: "bg-[#e7f2ed] text-[#1f6a54]" },
    { label: "Open roles", value: stats.jobs, icon: Briefcase, href: "/app/hiring", color: "bg-[#eef2f8] text-[#4a6a8a]" },
    { label: "Courses", value: stats.courses, icon: GraduationCap, href: "/app/learning", color: "bg-[#f7f1e3] text-[#9a7428]" },
    { label: "Pay runs", value: stats.runs, icon: Wallet, href: "/app/payroll", color: "bg-[#f3ecea] text-[#8a5a52]" },
  ];

  const tenant = session?.tenant;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Welcome{tenant?.name ? `, ${tenant.name}` : ""}</h1>
        <p className="text-[var(--muted)] mt-2">Your workspace at a glance. Everything connected, nothing scattered.</p>
      </div>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => (
          <Link href={c.href} key={c.label} className="card p-5 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-[var(--muted)]">{c.label}</p>
                <p className="text-3xl font-semibold mt-2">{c.value}</p>
              </div>
              <div className={`h-11 w-11 rounded-xl flex items-center justify-center ${c.color}`}>
                <c.icon size={20} />
              </div>
            </div>
          </Link>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <h2 className="text-lg font-semibold mb-1">Get started</h2>
          <p className="text-sm text-[var(--muted)] mb-5">Set up the core of your workspace.</p>
          <div className="space-y-3">
            {[
              { label: "Add your first person", href: "/app/people", desc: "Create a shared identity for a candidate or employee." },
              { label: "Post a role", href: "/app/hiring", desc: "Open a job and start building your pipeline." },
              { label: "Set up pay", href: "/app/payroll", desc: "Add salary structures and run payroll with confidence." },
            ].map((item) => (
              <Link key={item.label} href={item.href} className="flex items-center justify-between rounded-xl border border-[var(--line)] p-4 hover:bg-[var(--surface-2)]">
                <div>
                  <div className="font-medium text-sm">{item.label}</div>
                  <div className="text-sm text-[var(--muted)] mt-0.5">{item.desc}</div>
                </div>
                <ArrowRight size={18} className="text-[var(--muted)]" />
              </Link>
            ))}
          </div>
        </div>

        <div className="card p-6">
          <h2 className="text-lg font-semibold mb-1">The Humenex flow</h2>
          <p className="text-sm text-[var(--muted)] mb-5">A connected lifecycle, not disconnected tools.</p>
          <div className="space-y-3">
            {["A candidate applies for a role", "The team moves them through hiring", "One click hires them into People Ops", "Learning and pay pick up from the same person"].map((s, i) => (
              <div key={s} className="flex items-center gap-3">
                <div className="h-7 w-7 rounded-full bg-[var(--brand-soft)] text-[var(--brand-strong)] flex items-center justify-center text-xs font-semibold">{i+1}</div>
                <span className="text-sm">{s}</span>
              </div>
            ))}
          </div>
          <div className="mt-6 p-4 rounded-xl bg-[var(--bg-soft)] border border-[var(--line)]">
            <p className="text-sm font-medium">Flagship flow ready</p>
            <p className="text-sm text-[var(--muted)] mt-1">Hire an applicant from Hiring and Humenex creates the employee record automatically.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
