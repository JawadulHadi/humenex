"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Plus } from "lucide-react";

type Run = { id: string; period: string; status: string; payslips?: any[]; summary?: { payslipCount: number; grossTotal: string; deductionsTotal: string; netTotal: string; currency: string } };

export default function PayrollPage() {
  const [runs, setRuns] = useState<Run[]>([]);
  const [selectedRun, setSelectedRun] = useState<Run | null>(null);
  const [structures, setStructures] = useState<any[]>([]);
  const [people, setPeople] = useState<any[]>([]);
  const [err, setErr] = useState("");
  const [period, setPeriod] = useState("2026-12");
  const [structForm, setStructForm] = useState({ employeeId:"", baseSalary:"", allowances:"0", deductions:"0", currency:"USD" });

  async function load(){
    try {
      const [r,s,p] = await Promise.all([api<Run[]>("/payroll/runs"), api<any[]>("/payroll/salary-structures"), api<any[]>("/people")]);
      setRuns(r); setStructures(s); setPeople(p);
      if(p[0] && !structForm.employeeId) setStructForm(f=>({...f, employeeId:p[0].id}));
    } catch(e:any){ setErr(e.message); }
  }
  useEffect(()=>{ load(); }, []);

  async function createRun(e:React.FormEvent){ e.preventDefault(); try{ await api("/payroll/runs",{method:"POST",body:JSON.stringify({period})}); load(); } catch(e:any){ setErr(e.message);} }
  async function saveStruct(e:React.FormEvent){ e.preventDefault(); try{ await api("/payroll/salary-structures",{method:"POST",body:JSON.stringify(structForm)}); load(); } catch(e:any){ setErr(e.message);} }
  async function setRunStatus(id: string, status: string) {
    try { await api(`/payroll/runs/${id}/status`, { method: "PATCH", body: JSON.stringify({ status })}); await load(); if (selectedRun?.id === id) await viewRun(id); } catch(e:any){ setErr(e.message); }
  }
  async function viewRun(id: string) {
    try { const run = await api<Run>(`/payroll/runs/${id}`); setSelectedRun(run); } catch(e:any){ setErr(e.message); }
  }

  const nextStatus = (status: string) => status === "draft" ? "processed" : status === "processed" ? "paid" : null;
  const personName = (id:string) => { const p = people.find(x=>x.id===id); return p ? `${p.firstName} ${p.lastName}` : id.slice(0,8); };

  return (
    <div className="space-y-6">
      <div><h1 className="text-3xl font-semibold tracking-tight">Pay</h1><p className="text-[var(--muted)] mt-2">Salary structures, pay runs, and payslips - connected to real people data.</p></div>
      {err && <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">{err}</div>}

      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={saveStruct} className="card p-6 space-y-4">
          <h2 className="font-semibold text-lg">Salary structure</h2>
          <div><label className="label">Employee (person)</label><select className="input" value={structForm.employeeId} onChange={e=>setStructForm({...structForm,employeeId:e.target.value})}>{people.map(p=><option key={p.id} value={p.id}>{p.firstName} {p.lastName}</option>)}</select></div>
          <div className="grid grid-cols-3 gap-3">
            <div><label className="label">Base</label><input className="input" value={structForm.baseSalary} onChange={e=>setStructForm({...structForm,baseSalary:e.target.value})} placeholder="5000"/></div>
            <div><label className="label">Allowances</label><input className="input" value={structForm.allowances} onChange={e=>setStructForm({...structForm,allowances:e.target.value})}/></div>
            <div><label className="label">Deductions</label><input className="input" value={structForm.deductions} onChange={e=>setStructForm({...structForm,deductions:e.target.value})}/></div>
          </div>
          <button className="btn btn-primary">Save structure</button>
        </form>

        <form onSubmit={createRun} className="card p-6 space-y-4">
          <h2 className="font-semibold text-lg">Run payroll</h2>
          <p className="text-sm text-[var(--muted)]">Generate payslips for everyone with a salary structure.</p>
          <div><label className="label">Period (YYYY-MM)</label><input className="input" value={period} onChange={e=>setPeriod(e.target.value)} placeholder="2026-12"/></div>
          <button className="btn btn-primary"><Plus size={16}/> Create pay run</button>
          <div className="text-sm text-[var(--muted)]">Structures on file: {structures.length}</div>
        </form>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card overflow-hidden">
          <div className="px-6 py-4 border-b border-[var(--line)] font-medium">Pay runs</div>
          {runs.length===0 ? <div className="p-6 text-[var(--muted)]">No pay runs yet.</div> :
          <div className="divide-y divide-[var(--line)]">{runs.map(r=>(
            <div key={r.id} className="px-6 py-4 flex items-center justify-between gap-4">
              <button className="text-left" onClick={()=>viewRun(r.id)}>
                <div className="font-medium">{r.period}</div>
                <div className="text-sm text-[var(--muted)]">{r.payslips?.length || 0} payslips</div>
              </button>
              <div className="flex items-center gap-2">
                <span className="pill capitalize">{r.status}</span>
                {nextStatus(r.status) && <button className="btn btn-secondary text-xs" onClick={()=>setRunStatus(r.id, nextStatus(r.status)!)}>Mark {nextStatus(r.status)}</button>}
              </div>
            </div>
          ))}</div>}
        </div>

        <div className="card overflow-hidden">
          <div className="px-6 py-4 border-b border-[var(--line)] font-medium">Run details</div>
          {!selectedRun ? <div className="p-6 text-[var(--muted)]">Select a pay run to view totals and payslips.</div> : (
            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="font-medium">{selectedRun.period}</div>
                  <div className="text-sm text-[var(--muted)] capitalize">{selectedRun.status}</div>
                </div>
                <span className="pill">{selectedRun.summary?.payslipCount ?? selectedRun.payslips?.length ?? 0} payslips</span>
              </div>
              <div className="grid grid-cols-3 gap-3 text-sm">
                <div className="rounded-lg bg-[var(--surface-2)] p-3"><div className="text-[var(--muted)]">Gross</div><div className="font-semibold">{selectedRun.summary?.grossTotal ?? "-"}</div></div>
                <div className="rounded-lg bg-[var(--surface-2)] p-3"><div className="text-[var(--muted)]">Deductions</div><div className="font-semibold">{selectedRun.summary?.deductionsTotal ?? "-"}</div></div>
                <div className="rounded-lg bg-[var(--surface-2)] p-3"><div className="text-[var(--muted)]">Net</div><div className="font-semibold">{selectedRun.summary?.netTotal ?? "-"}</div></div>
              </div>
              <div className="divide-y divide-[var(--line)] border border-[var(--line)] rounded-lg">
                {(selectedRun.payslips || []).length === 0 ? <div className="p-4 text-sm text-[var(--muted)]">No payslips.</div> :
                  (selectedRun.payslips || []).map((s:any) => (
                    <div key={s.id} className="p-4 text-sm flex items-center justify-between gap-3">
                      <div>
                        <div className="font-medium">{personName(s.employeeId)}</div>
                        <div className="text-[var(--muted)]">Gross {s.grossPay} · Deduct {s.totalDeductions}</div>
                      </div>
                      <div className="font-semibold">{s.netPay} {s.currency}</div>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
