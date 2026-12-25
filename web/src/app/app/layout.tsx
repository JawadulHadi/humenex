"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LayoutDashboard, Users, Briefcase, GraduationCap, Wallet, CreditCard, LogOut, Menu } from "lucide-react";
import { getSession, logout as logoutSession } from "@/lib/api";
import type { Session } from "@/lib/types";

const nav = [
  { href: "/app", label: "Overview", icon: LayoutDashboard },
  { href: "/app/people", label: "People Ops", icon: Users },
  { href: "/app/hiring", label: "Hiring", icon: Briefcase },
  { href: "/app/learning", label: "Learning", icon: GraduationCap },
  { href: "/app/payroll", label: "Pay", icon: Wallet },
  { href: "/app/billing", label: "Plans & Billing", icon: CreditCard },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [session, setSession] = useState<Session | null>(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const s = await getSession();
      if (!mounted) return;
      if (!s) {
        router.replace("/login");
        return;
      }
      setSession(s);
      setLoading(false);
    })();
    return () => { mounted = false; };
  }, [router]);

  async function logout() {
    await logoutSession();
    router.push("/login");
    router.refresh();
  }

  const user = session?.user;
  const tenant = session?.tenant;

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--bg)] flex items-center justify-center text-[var(--muted)]">
        Loading workspace...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] flex">
      <aside className={`fixed inset-y-0 left-0 z-30 w-72 border-r border-[var(--line)] bg-white px-4 py-5 transform transition-transform md:static md:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex items-center gap-3 px-2 mb-8">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--brand)] text-white font-bold">H</div>
          <div>
            <div className="font-semibold">Humenex</div>
            <div className="text-xs text-[var(--muted)]">{tenant?.name || "Workspace"}</div>
          </div>
        </div>
        <nav className="space-y-1">
          {nav.map((item) => {
            const active = pathname === item.href;
            return (
              <Link key={item.href} href={item.href} onClick={() => setOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium ${active ? "bg-[var(--brand-soft)] text-[var(--brand-strong)]" : "text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--ink)]"}`}>
                <item.icon size={18} />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-[var(--line)]">
          <div className="px-2 mb-3">
            <div className="text-sm font-medium">{user ? `${user.firstName} ${user.lastName}` : ""}</div>
            <div className="text-xs text-[var(--muted)]">{user?.email || ""}</div>
          </div>
          <button onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-[var(--muted)] hover:bg-[var(--surface-2)]">
            <LogOut size={18} /> Sign out
          </button>
        </div>
      </aside>
      {open && <div className="fixed inset-0 z-20 bg-black/20 md:hidden" onClick={() => setOpen(false)} />}
      <div className="flex-1 min-w-0">
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-[var(--line)] bg-white/90 backdrop-blur px-5 py-4 md:px-8">
          <div className="flex items-center gap-3">
            <button className="md:hidden p-2 -ml-2" onClick={() => setOpen(true)}><Menu size={20} /></button>
            <div>
              <div className="text-sm text-[var(--muted)]">Humenex workspace</div>
              <div className="font-semibold">{tenant?.name || "Your workspace"}</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="pill uppercase">{tenant?.planCode || "free"} plan</span>
          </div>
        </header>
        <main className="p-5 md:p-8">{children}</main>
      </div>
    </div>
  );
}
