import Link from "next/link";
import { ArrowRight, Users, Briefcase, GraduationCap, Wallet, ShieldCheck, Sparkles } from "lucide-react";

const spaces = [
  { icon: Users, title: "People Hub", desc: "One shared identity for every person across their whole journey." },
  { icon: Briefcase, title: "Hiring", desc: "Move from role to offer to hire without losing context." },
  { icon: Sparkles, title: "People Ops", desc: "Teams, leave, attendance, and daily rhythm in one place." },
  { icon: GraduationCap, title: "Learning", desc: "Grow skills with courses, progress, and certifications." },
  { icon: Wallet, title: "Pay", desc: "Salary structures and pay runs connected to real data." },
  { icon: ShieldCheck, title: "Workspace Control", desc: "Roles, plans, and secure multi-tenant foundations." },
];

export default function Home() {
  return (
    <main className="min-h-screen brand-gradient">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--brand)] text-white font-bold">H</div>
          <div>
            <div className="text-lg font-semibold tracking-tight">Humenex</div>
            <div className="text-xs text-[var(--muted)] -mt-0.5">Unified Workforce OS</div>
          </div>
        </div>
        <nav className="hidden md:flex items-center gap-8 text-sm text-[var(--muted)]">
          <a href="#spaces" className="hover:text-[var(--ink)]">Product</a>
          <a href="#flow" className="hover:text-[var(--ink)]">How it works</a>
          <a href="#pricing" className="hover:text-[var(--ink)]">Plans</a>
        </nav>
        <div className="flex items-center gap-3">
          <Link href="/login" className="btn btn-secondary">Sign in</Link>
          <Link href="/register" className="btn btn-primary">Create workspace</Link>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 pt-10 pb-16 md:pt-20 md:pb-24">
        <div className="max-w-3xl animate-fade-up">
          <div className="flex items-center gap-3 mb-5">
            <div className="pill">Human + Nexus</div>
            <img src="/humenex-mark.svg" alt="Humenex mark" className="h-8 w-8 rounded-lg animate-float-soft" />
          </div>
          <h1 className="text-5xl md:text-7xl font-semibold tracking-tight leading-[1.02] text-[var(--ink)]">
            Where your whole
            <span className="text-[var(--brand)]"> people journey</span> comes together.
          </h1>
          <p className="mt-6 text-lg md:text-xl text-[var(--muted)] max-w-2xl leading-8">
            Humenex connects hiring, people ops, learning, and pay in one calm workspace.
            One identity. No re-entry. Workflows that hand off themselves.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-4 animate-fade-up-delay">
            <Link href="/register" className="btn btn-primary px-6 py-3.5 text-base hover-lift">
              Start your workspace <ArrowRight size={18} />
            </Link>
            <Link href="/login" className="btn btn-secondary px-6 py-3.5 text-base hover-lift">
              I already have an account
            </Link>
          </div>
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-[var(--muted)]">
            <span>✓ Multi-tenant ready</span>
            <span>✓ Plan-aware from day one</span>
            <span>✓ Built for growing teams</span>
          </div>
        </div>
      </section>

      <section id="spaces" className="mx-auto max-w-7xl px-6 pb-20">
        <div className="mb-8">
          <p className="text-sm font-semibold text-[var(--brand)] mb-2">THE WORKSPACE</p>
          <h2 className="text-3xl md:text-4xl font-semibold tracking-tight">Everything connected. Nothing scattered.</h2>
        </div>
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {spaces.map((s) => (
            <div key={s.title} className="card p-6 hover-lift">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand)]">
                <s.icon size={22} />
              </div>
              <h3 className="text-lg font-semibold mb-2">{s.title}</h3>
              <p className="text-[var(--muted)] leading-7 text-[0.95rem]">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="flow" className="mx-auto max-w-7xl px-6 pb-20">
        <div className="card p-8 md:p-10 grid gap-10 md:grid-cols-2 items-center">
          <div>
            <p className="text-sm font-semibold text-[var(--brand)] mb-2">A FLOW THAT FEELS NATURAL</p>
            <h2 className="text-3xl md:text-4xl font-semibold tracking-tight mb-4">Hire to onboard. Time to pay. Role to growth.</h2>
            <p className="text-[var(--muted)] leading-8">
              When a candidate says yes, Humenex can turn that moment into an employee record, a plan for day one,
              and the path ahead — without copying the same details twice.
            </p>
          </div>
          <div className="space-y-3">
            {["Candidate accepted in Hiring", "Person profile linked automatically", "Employee record created in People Ops", "Ready for learning and payroll"].map((step, i) => (
              <div key={step} className="flex items-center gap-4 rounded-xl border border-[var(--line)] bg-[var(--surface-2)] px-4 py-3.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--brand)] text-white text-sm font-semibold">{i + 1}</div>
                <span className="text-[0.95rem]">{step}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="pricing" className="mx-auto max-w-7xl px-6 pb-24">
        <div className="mb-8">
          <p className="text-sm font-semibold text-[var(--brand)] mb-2">PLANS THAT GROW WITH YOU</p>
          <h2 className="text-3xl md:text-4xl font-semibold tracking-tight">Start simple. Scale when it matters.</h2>
        </div>
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {[
            { name: "Free", price: "$0", note: "For small teams", features: ["Up to 5 seats", "People Ops core", "Leave tracking"] },
            { name: "Starter", price: "$49", note: "For growing teams", features: ["Up to 25 seats", "Hiring + People Ops", "Hiring pipeline"] },
            { name: "Pro", price: "$199", note: "For scaling teams", features: ["Up to 100 seats", "All modules", "Learning + Pay", "Priority support"], featured: true },
            { name: "Enterprise", price: "Custom", note: "For larger orgs", features: ["Unlimited seats", "All modules", "SSO/SLA", "Dedicated support"] },
          ].map((p) => (
            <div key={p.name} className={`card p-6 ${p.featured ? "ring-2 ring-[var(--brand)]" : ""}`}>
              {p.featured && <div className="pill mb-3">Most popular</div>}
              <h3 className="text-xl font-semibold">{p.name}</h3>
              <div className="mt-2 flex items-end gap-1">
                <span className="text-3xl font-semibold">{p.price}</span>
                {p.price !== "Custom" && <span className="text-[var(--muted)] mb-1">/mo</span>}
              </div>
              <p className="text-sm text-[var(--muted)] mt-1 mb-5">{p.note}</p>
              <ul className="space-y-2.5 text-sm">
                {p.features.map((f) => <li key={f} className="flex gap-2"><span className="text-[var(--brand)]">•</span><span>{f}</span></li>)}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-[var(--line)] bg-white/60">
        <div className="mx-auto max-w-7xl px-6 py-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="font-semibold">Humenex</div>
            <div className="text-sm text-[var(--muted)]">Built with care for teams who believe people systems should feel connected.</div>
          </div>
          <div className="text-sm text-[var(--muted)]">© 2026 Humenex. Where work comes together.</div>
        </div>
      </footer>
    </main>
  );
}

