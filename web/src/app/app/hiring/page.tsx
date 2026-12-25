"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Plus, UserCheck } from "lucide-react";

type Job = { id: string; title: string; department?: string; location?: string; status: string };
type AppRow = { id: string; jobId: string; personId: string; status: string; source?: string };
type Person = { id: string; firstName: string; lastName: string };

const APP_STATUSES = ["applied", "screening", "interview", "offer", "hired", "rejected"];
const JOB_STATUSES = ["draft", "open", "closed"];

export default function HiringPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [apps, setApps] = useState<AppRow[]>([]);
  const [people, setPeople] = useState<Person[]>([]);
  const [err, setErr] = useState("");
  const [jobForm, setJobForm] = useState({ title: "", department: "", location: "", status: "open" });
  const [appForm, setAppForm] = useState({ jobId: "", personId: "", source: "" });
  const [showJob, setShowJob] = useState(false);
  const [showApp, setShowApp] = useState(false);

  async function load() {
    try {
      const [j, a, p] = await Promise.all([api<Job[]>("/ats/jobs"), api<AppRow[]>("/ats/applications"), api<Person[]>("/people")]);
      setJobs(j); setApps(a); setPeople(p);
      if (j[0] && !appForm.jobId) setAppForm(f=>({...f, jobId: j[0].id}));
      if (p[0] && !appForm.personId) setAppForm(f=>({...f, personId: p[0].id}));
    } catch (e:any) { setErr(e.message); }
  }
  useEffect(()=>{ load(); }, []);

  async function createJob(e: React.FormEvent) {
    e.preventDefault();
    try { await api("/ats/jobs", {method:"POST", body: JSON.stringify(jobForm)}); setJobForm({title:"",department:"",location:"",status:"open"}); setShowJob(false); load(); }
    catch(e:any){ setErr(e.message); }
  }
  async function createApp(e: React.FormEvent) {
    e.preventDefault();
    try { await api("/ats/applications", {method:"POST", body: JSON.stringify(appForm)}); setShowApp(false); load(); }
    catch(e:any){ setErr(e.message); }
  }
  async function hire(id: string) {
    if(!confirm("Hire this candidate into People Ops? This creates an employee record from the same person.")) return;
    try { await api(`/ats/applications/${id}/hire`, {method:"POST", body: JSON.stringify({})}); load(); }
    catch(e:any){ setErr(e.message); }
  }
  async function updateStatus(id: string, status: string) {
    try { await api(`/ats/applications/${id}/status`, {method:"PATCH", body: JSON.stringify({ status })}); load(); }
    catch(e:any){ setErr(e.message); }
  }
  async function updateJobStatus(id: string, status: string) {
    try { await api(`/ats/jobs/${id}/status`, {method:"PATCH", body: JSON.stringify({ status })}); load(); }
    catch(e:any){ setErr(e.message); }
  }

  const personName = (id:string) => { const p = people.find(x=>x.id===id); return p ? `${p.firstName} ${p.lastName}` : id.slice(0,8); };
  const jobTitle = (id:string) => jobs.find(x=>x.id===id)?.title || id.slice(0,8);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Hiring</h1>
        <p className="text-[var(--muted)] mt-2">Open roles, track candidates, and turn a yes into a hire  without re-entry.</p>
      </div>
      {err && <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">{err}</div>}

      <div className="flex gap-3">
        <button className="btn btn-primary" onClick={()=>setShowJob(!showJob)}><Plus size={16}/> New role</button>
        <button className="btn btn-secondary" onClick={()=>setShowApp(!showApp)}><Plus size={16}/> Add application</button>
      </div>

      {showJob && (
        <form onSubmit={createJob} className="card p-6 grid gap-4 md:grid-cols-2">
          <div><label className="label">Role title</label><input className="input" value={jobForm.title} onChange={e=>setJobForm({...jobForm,title:e.target.value})} required/></div>
          <div><label className="label">Department</label><input className="input" value={jobForm.department} onChange={e=>setJobForm({...jobForm,department:e.target.value})}/></div>
          <div><label className="label">Location</label><input className="input" value={jobForm.location} onChange={e=>setJobForm({...jobForm,location:e.target.value})}/></div>
          <div><label className="label">Status</label><select className="input" value={jobForm.status} onChange={e=>setJobForm({...jobForm,status:e.target.value})}><option value="open">Open</option><option value="draft">Draft</option><option value="closed">Closed</option></select></div>
          <div className="md:col-span-2"><button className="btn btn-primary">Create role</button></div>
        </form>
      )}

      {showApp && (
        <form onSubmit={createApp} className="card p-6 grid gap-4 md:grid-cols-2">
          <div><label className="label">Role</label><select className="input" value={appForm.jobId} onChange={e=>setAppForm({...appForm,jobId:e.target.value})}>{jobs.map(j=><option key={j.id} value={j.id}>{j.title}</option>)}</select></div>
          <div><label className="label">Person</label><select className="input" value={appForm.personId} onChange={e=>setAppForm({...appForm,personId:e.target.value})}>{people.map(p=><option key={p.id} value={p.id}>{p.firstName} {p.lastName}</option>)}</select></div>
          <div><label className="label">Source</label><input className="input" value={appForm.source} onChange={e=>setAppForm({...appForm,source:e.target.value})} placeholder="LinkedIn, referral, etc."/></div>
          <div className="md:col-span-2"><button className="btn btn-primary">Add application</button></div>
        </form>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card overflow-hidden">
          <div className="px-6 py-4 border-b border-[var(--line)] font-medium">Open roles</div>
          {jobs.length===0 ? <div className="p-6 text-[var(--muted)]">No roles yet.</div> :
          <div className="divide-y divide-[var(--line)]">{jobs.map(j=>(
            <div key={j.id} className="px-6 py-4 flex items-center justify-between gap-4">
              <div><div className="font-medium">{j.title}</div><div className="text-sm text-[var(--muted)]">{j.department || "No department"} | {j.location || "No location"}</div></div>
              <select className="input !py-1.5 !w-auto text-xs capitalize" value={j.status} onChange={(e)=>updateJobStatus(j.id, e.target.value)}>
                {JOB_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          ))}</div>}
        </div>

        <div className="card overflow-hidden">
          <div className="px-6 py-4 border-b border-[var(--line)] font-medium">Applications</div>
          {apps.length===0 ? <div className="p-6 text-[var(--muted)]">No applications yet.</div> :
          <div className="divide-y divide-[var(--line)]">{apps.map(a=>(
            <div key={a.id} className="px-6 py-4 flex items-center justify-between gap-4">
              <div>
                <div className="font-medium">{personName(a.personId)}</div>
                <div className="text-sm text-[var(--muted)]">{jobTitle(a.jobId)}  <span className="capitalize">{a.status}</span></div>
              </div>
              <div className="flex items-center gap-2">
                <select className="input !py-1.5 !w-auto text-xs" value={a.status} onChange={(e)=>updateStatus(a.id, e.target.value)} disabled={a.status === "hired"}>
                  {APP_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                {a.status !== "hired" ? (
                  <button className="btn btn-secondary text-xs" onClick={()=>hire(a.id)}><UserCheck size={14}/> Hire</button>
                ) : <span className="pill">Hired</span>}
              </div>
            </div>
          ))}</div>}
        </div>
      </div>
    </div>
  );
}
