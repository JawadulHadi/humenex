"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Plus } from "lucide-react";

type Course = { id: string; title: string; description?: string; status: string; durationMinutes?: number };
type Enrollment = { id: string; courseId: string; personId: string; status: string; progressPercent: number };
type Person = { id: string; firstName: string; lastName: string };

export default function LearningPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [people, setPeople] = useState<Person[]>([]);
  const [err, setErr] = useState("");
  const [show, setShow] = useState(false);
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
  async function create(e:React.FormEvent){ e.preventDefault(); try{ await api("/lms/courses",{method:"POST",body:JSON.stringify(form)}); setShow(false); setForm({title:"",description:"",status:"published",durationMinutes:60}); load(); } catch(e:any){ setErr(e.message);} }
  async function enroll(e:React.FormEvent){ e.preventDefault(); try{ await api("/lms/enrollments",{method:"POST",body:JSON.stringify(enrollForm)}); load(); } catch(e:any){ setErr(e.message);} }
  async function updateEnrollment(id: string, patch: Partial<Enrollment>) {
    try { await api(`/lms/enrollments/${id}`, { method:"PATCH", body: JSON.stringify(patch)}); load(); } catch(e:any){ setErr(e.message); }
  }

  const courseTitle = (id:string) => courses.find(c=>c.id===id)?.title || id.slice(0,8);
  const personName = (id:string) => { const p = people.find(x=>x.id===id); return p ? `${p.firstName} ${p.lastName}` : id.slice(0,8); };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div><h1 className="text-3xl font-semibold tracking-tight">Learning</h1><p className="text-[var(--muted)] mt-2">Build skills that move with your people.</p></div>
        <button className="btn btn-primary" onClick={()=>setShow(!show)}><Plus size={16}/> New course</button>
      </div>
      {err && <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">{err}</div>}
      {show && <form onSubmit={create} className="card p-6 grid gap-4 md:grid-cols-2">
        <div><label className="label">Title</label><input className="input" value={form.title} onChange={e=>setForm({...form,title:e.target.value})} required/></div>
        <div><label className="label">Duration (minutes)</label><input className="input" type="number" value={form.durationMinutes} onChange={e=>setForm({...form,durationMinutes:Number(e.target.value)})}/></div>
        <div className="md:col-span-2"><label className="label">Description</label><input className="input" value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></div>
        <div className="md:col-span-2"><button className="btn btn-primary">Create course</button></div>
      </form>}

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {courses.length===0 ? <div className="card p-6 text-[var(--muted)]">No courses yet. Create one to start building growth paths.</div> :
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
