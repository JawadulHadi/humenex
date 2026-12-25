"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Plus } from "lucide-react";

type Run = { id: string; period: string; status: string; payslips?: any[] };

export default function PayrollPage() {
  const [runs, setRuns] = useState<Run[]>([]);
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
    try { await api(`/payroll/runs/${id}/status`, { method: "PATCH", body: JSON.stringify({ status })}); load(); } catch(e:any){ setErr(e.message); }
  }

  const nextStatus = (status: string) => status === "draft" ? "processed" : status === "processed" ? "paid" : null;

  return (
    <div className="space-y-6">
      <div><h1 className="text-3xl font-semibold tracking-tight">Pay</h1><p className="text-[var(--muted)] mt-2">Salary structures, pay runs, and payslips  connected to real people data.</p></div>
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

      <div className="card overflow-hidden">
        <div className="px-6 py-4 border-b border-[var(--line)] font-medium">Pay runs</div>
        {runs.length===0 ? <div className="p-6 text-[var(--muted)]">No pay runs yet.</div> :
        <div className="divide-y divide-[var(--line)]">{runs.map(r=>(
          <div key={r.id} className="px-6 py-4 flex items-center justify-between gap-4">
            <div><div className="font-medium">{r.period}</div><div className="text-sm text-[var(--muted)]">{r.payslips?.length || 0} payslips</div></div>
            <div className="flex items-center gap-2">
              <span className="pill capitalize">{r.status}</span>
              {nextStatus(r.status) && <button className="btn btn-secondary text-xs" onClick={()=>setRunStatus(r.id, nextStatus(r.status)!)}>Mark {nextStatus(r.status)}</button>}
            </div>
          </div>
        ))}</div>}
      </div>
    </div>
  );
}
