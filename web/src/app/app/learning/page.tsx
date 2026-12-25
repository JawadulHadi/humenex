"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Plus, Upload, Sparkles } from "lucide-react";

type Course = { id: string; title: string; description?: string; status: string; durationMinutes?: number };
type Enrollment = { id: string; courseId: string; personId: string; status: string; progressPercent: number };
type Person = { id: string; firstName: string; lastName: string };

function parseCsv(text: string) {
  const lines = text.replace(/\r\n/g, "\n").split("\n").filter((l) => l.trim().length > 0);
  if (lines.length < 2) return [];
  const headers = lines[0].split(",").map((h) => h.trim().toLowerCase());
  return lines.slice(1).map((line) => {
    const cols = line.split(",").map((c) => c.trim());
    const row: any = {};
    headers.forEach((h, i) => { row[h] = cols[i] ?? ""; });
    return {
      title: row.title || "",
      description: row.description || undefined,
      status: row.status || "draft",
      durationMinutes: row.durationminutes ? Number(row.durationminutes) : 0,
    };
  }).filter((r) => r.title);
}

export default function LearningPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [people, setPeople] = useState<Person[]>([]);
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const [show, setShow] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [importText, setImportText] = useState("");
  const [form, setForm] = useState({ title: "", description: "", status: "published", durationMinutes: 60 });
  const [enrollForm, setEnrollForm] = useState({ courseId: "", personId: "" });

  async function load(){
    try{
      const [c,e,p] = await Promise.all([api<Course[]>("/lms/courses"), api<Enrollment[]>("/lms/enrollments"), api<Person[]>("/people")]);
      setCourses(c); setEnrollments(e); setPeople(p);
      if (c[0] && !enrollForm.courseId) setEnrollForm(f=>({...f, courseId:c[0].id}));
      if (p[0] && !enrollForm.personId) setEnrollForm(f=>({...f, personId:p[0].id}));
    } catch(e:any){ setErr(e.message); }
  }
  useEffect(()=>{ load(); }, []);
  async function create(e:React.FormEvent){ e.preventDefault(); setErr(""); setMsg(""); try{ await api("/lms/courses",{method:"POST",body:JSON.stringify(form)}); setShow(false); setForm({title:"",description:"",status:"published",durationMinutes:60}); load(); } catch(e:any){ setErr(e.message);} }
  async function enroll(e:React.FormEvent){ e.preventDefault(); setErr(""); setMsg(""); try{ await api("/lms/enrollments",{method:"POST",body:JSON.stringify(enrollForm)}); load(); } catch(e:any){ setErr(e.message);} }
  async function updateEnrollment(id: string, patch: Partial<Enrollment>) {
    try { await api(`/lms/enrollments/${id}`, { method:"PATCH", body: JSON.stringify(patch)}); load(); } catch(e:any){ setErr(e.message); }
  }
  async function seedSamples() {
    setErr(""); setMsg("");
    try {
      const res = await api<any>("/lms/courses/seed-samples", { method: "POST", body: JSON.stringify({}) });
      setMsg(`Loaded sample courses (created: ${res.createdCount ?? 0}, skipped: ${res.skippedCount ?? 0})`);
      load();
    } catch(e:any){ setErr(e.message); }
  }
  async function importCourses() {
    setErr(""); setMsg("");
    try {
      let items: any[] = [];
      const trimmed = importText.trim();
      if (!trimmed) { setErr("Paste JSON or CSV course data first."); return; }
      if (trimmed.startsWith("[")) items = JSON.parse(trimmed);
      else if (trimmed.startsWith("{")) { const obj = JSON.parse(trimmed); items = Array.isArray(obj.courses) ? obj.courses : []; }
      else items = parseCsv(trimmed);
      if (!items.length) { setErr("No courses found to import."); return; }
      const res = await api<any>("/lms/courses/import", { method: "POST", body: JSON.stringify({ courses: items }) });
      setMsg(`Imported courses (created: ${res.createdCount ?? 0}, skipped: ${res.skippedCount ?? 0})`);
      setImportText(""); setShowImport(false); load();
    } catch(e:any){ setErr(e.message || "Import failed"); }
  }
  async function onFile(file: File | null) {
    if (!file) return;
    const text = await file.text();
    setImportText(text);
  }

  const courseTitle = (id:string) => courses.find(c=>c.id===id)?.title || id.slice(0,8);
  const personName = (id:string) => { const p = people.find(x=>x.id===id); return p ? `${p.firstName} ${p.lastName}` : id.slice(0,8); };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div><h1 className="text-3xl font-semibold tracking-tight">Learning</h1><p className="text-[var(--muted)] mt-2">Build skills that move with your people.</p></div>
        <div className="flex gap-2 flex-wrap">
          <button className="btn btn-secondary" onClick={seedSamples}><Sparkles size={16}/> Load samples</button>
          <button className="btn btn-secondary" onClick={()=>setShowImport(!showImport)}><Upload size={16}/> Import</button>
          <button className="btn btn-primary" onClick={()=>setShow(!show)}><Plus size={16}/> New course</button>
        </div>
      </div>
      {err && <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">{err}</div>}
      {msg && <div className="rounded-lg bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-700">{msg}</div>}

      {showImport && <div className="card p-6 space-y-4">
        <h2 className="font-semibold text-lg">Import courses (CSV or JSON)</h2>
        <p className="text-sm text-[var(--muted)]">CSV columns: title,description,status,durationMinutes. Or paste a JSON array / {"{ courses: [...] }"}.</p>
        <input className="input" type="file" accept=".csv,.json,.txt" onChange={(e)=>onFile(e.target.files?.[0] || null)} />
        <textarea className="input min-h-32" value={importText} onChange={(e)=>setImportText(e.target.value)} placeholder={"title,description,status,durationMinutes\nSQL Basics,Learn SQL,published,90"} />
        <div className="flex gap-2"><button className="btn btn-primary" onClick={importCourses}>Import</button><button className="btn btn-secondary" onClick={()=>setShowImport(false)}>Cancel</button></div>
      </div>}

      {show && <form onSubmit={create} className="card p-6 grid gap-4 md:grid-cols-2">
        <div><label className="label">Title</label><input className="input" value={form.title} onChange={e=>setForm({...form,title:e.target.value})} required/></div>
        <div><label className="label">Duration (minutes)</label><input className="input" type="number" value={form.durationMinutes} onChange={e=>setForm({...form,durationMinutes:Number(e.target.value)})}/></div>
        <div className="md:col-span-2"><label className="label">Description</label><input className="input" value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></div>
        <div className="md:col-span-2"><button className="btn btn-primary">Create course</button></div>
      </form>}

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {courses.length===0 ? <div className="card p-6 text-[var(--muted)]">No courses yet. Load samples or create one to start building growth paths.</div> :
        courses.map(c => (
          <div key={c.id} className="card p-6">
            <div className="flex items-start justify-between gap-3">
              <h3 className="font-semibold text-lg">{c.title}</h3>
              <span className="pill capitalize">{c.status}</span>
            </div>
            <p className="text-sm text-[var(--muted)] mt-3 leading-6">{c.description || "No description yet."}</p>
            <div className="mt-5 text-sm text-[var(--muted)]">{c.durationMinutes || 0} minutes</div>
          </div>
        ))}
      </div>

      <div className="card p-6 space-y-4">
        <h2 className="font-semibold text-lg">Enroll a person</h2>
        <form onSubmit={enroll} className="grid gap-4 md:grid-cols-3">
          <div><label className="label">Course</label><select className="input" value={enrollForm.courseId} onChange={e=>setEnrollForm({...enrollForm,courseId:e.target.value})}>{courses.map(c=><option key={c.id} value={c.id}>{c.title}</option>)}</select></div>
          <div><label className="label">Person</label><select className="input" value={enrollForm.personId} onChange={e=>setEnrollForm({...enrollForm,personId:e.target.value})}>{people.map(p=><option key={p.id} value={p.id}>{p.firstName} {p.lastName}</option>)}</select></div>
          <div className="flex items-end"><button className="btn btn-primary">Enroll</button></div>
        </form>
      </div>

      <div className="card overflow-hidden">
        <div className="px-6 py-4 border-b border-[var(--line)] font-medium">Enrollments</div>
        {enrollments.length===0 ? <div className="p-6 text-[var(--muted)]">No enrollments yet.</div> :
        <div className="divide-y divide-[var(--line)]">{enrollments.map(e => (
          <div key={e.id} className="px-6 py-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="font-medium">{personName(e.personId)}</div>
              <div className="text-sm text-[var(--muted)]">{courseTitle(e.courseId)}</div>
            </div>
            <div className="flex items-center gap-2">
              <select className="input !py-1.5 !w-auto text-xs" value={e.status} onChange={(ev)=>updateEnrollment(e.id, { status: ev.target.value as any })}>
                <option value="enrolled">enrolled</option>
                <option value="in_progress">in_progress</option>
                <option value="completed">completed</option>
                <option value="dropped">dropped</option>
              </select>
              <input className="input !py-1.5 !w-24 text-xs" type="number" min={0} max={100} value={e.progressPercent} onChange={(ev)=>updateEnrollment(e.id, { progressPercent: Number(ev.target.value) })} />
              <span className="text-xs text-[var(--muted)]">%</span>
            </div>
          </div>
        ))}</div>}
      </div>
    </div>
  );
}
