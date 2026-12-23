"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Plus } from "lucide-react";

export default function LearningPage() {
  const [courses, setCourses] = useState<any[]>([]);
  const [err, setErr] = useState("");
  const [show, setShow] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", status: "published", durationMinutes: 60 });

  async function load(){ try{ setCourses(await api<any[]>("/lms/courses")); } catch(e:any){ setErr(e.message); } }
  useEffect(()=>{ load(); }, []);
  async function create(e:React.FormEvent){ e.preventDefault(); try{ await api("/lms/courses",{method:"POST",body:JSON.stringify(form)}); setShow(false); setForm({title:"",description:"",status:"published",durationMinutes:60}); load(); } catch(e:any){ setErr(e.message);} }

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
    </div>
  );
}
