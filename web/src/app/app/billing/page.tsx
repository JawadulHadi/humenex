"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";

export default function BillingPage() {
  const [plans, setPlans] = useState<any[]>([]);
  const [sub, setSub] = useState<any>(null);
  const [usage, setUsage] = useState<any>(null);
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");

  async function load(){
    try {
      const p = await api<any>("/billing/plans");
      setPlans(p.plans || []);
      const s = await api<any>("/billing/subscription").catch(()=>null);
      setSub(s);
      const u = await api<any>("/billing/usage").catch(()=>null);
      setUsage(u);
    } catch(e:any){ setErr(e.message); }
  }
  useEffect(()=>{ load(); }, []);

  async function changePlan(planCode: string) {
    setErr(""); setMsg("");
    try {
      await api("/billing/change-plan", { method:"POST", body: JSON.stringify({ planCode }) });
      setMsg(`Plan changed to ${planCode}.`);
      const t = localStorage.getItem("humenex_tenant");
      if (t) { const tenant = JSON.parse(t); tenant.planCode = planCode; localStorage.setItem("humenex_tenant", JSON.stringify(tenant)); }
      load();
    } catch(e:any){ setErr(e.message); }
  }

  const current = sub?.subscription?.planCode || usage?.subscription?.planCode;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Plans & Billing</h1>
        <p className="text-[var(--muted)] mt-2">Choose the plan that fits your team. Upgrade when you need more room.</p>
      </div>
      {err && <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">{err}</div>}
      {msg && <div className="rounded-lg bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-700">{msg}</div>}

      {usage && (
        <div className="card p-6">
          <h2 className="font-semibold mb-2">Current workspace plan</h2>
          <div className="flex flex-wrap gap-4 text-sm text-[var(--muted)]">
            <span>Plan: <strong className="text-[var(--ink)] capitalize">{usage.subscription?.planCode}</strong></span>
            <span>Seat limit: <strong className="text-[var(--ink)]">{usage.limits?.seats}</strong></span>
            <span>Modules: <strong className="text-[var(--ink)]">{(usage.limits?.modules || []).join(", ")}</strong></span>
          </div>
        </div>
      )}

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {plans.map((p:any) => (
          <div key={p.code} className={`card p-6 ${current===p.code ? "ring-2 ring-[var(--brand)]" : ""}`}>
            {current===p.code && <div className="pill mb-3">Current plan</div>}
            <h3 className="text-xl font-semibold">{p.name}</h3>
            <div className="mt-2 flex items-end gap-1">
              <span className="text-3xl font-semibold">{p.priceUsdMonthly === 0 && p.code !== "free" ? "Custom" : `$${p.priceUsdMonthly}`}</span>
              {!(p.priceUsdMonthly === 0 && p.code !== "free") && <span className="text-[var(--muted)] mb-1">/mo</span>}
            </div>
            <p className="text-sm text-[var(--muted)] mt-2 mb-4">Up to {p.seatLimit >= 100000 ? "unlimited" : p.seatLimit} seats</p>
            <ul className="space-y-2 text-sm mb-5">
              {(p.features || []).map((f:string)=><li key={f} className="flex gap-2"><span className="text-[var(--brand)]">•</span><span>{f}</span></li>)}
            </ul>
            <button className={`btn w-full ${current===p.code ? "btn-secondary" : "btn-primary"}`} disabled={current===p.code} onClick={()=>changePlan(p.code)}>
              {current===p.code ? "Current plan" : "Switch to this plan"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
