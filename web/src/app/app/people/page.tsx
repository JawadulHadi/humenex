"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Plus } from "lucide-react";

type Person = { id: string; firstName: string; lastName: string; email: string; personType: string; phone?: string };

export default function PeoplePage() {
  const [items, setItems] = useState<Person[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [show, setShow] = useState(false);
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", phone: "", personType: "employee" });

  async function load() {
    setLoading(true);
    try { setItems(await api<Person[]>("/people")); }
    catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);

  async function create(e: React.FormEvent) {
    e.preventDefault(); setError("");
    try {
      await api("/people", { method: "POST", body: JSON.stringify(form) });
      setForm({ firstName: "", lastName: "", email: "", phone: "", personType: "employee" });
      setShow(false); load();
    } catch (e: any) { setError(e.message); }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">People</h1>
          <p className="text-[var(--muted)] mt-2">The shared identity behind every hire, employee, learner, and pay record.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShow(!show)}><Plus size={16} /> Add person</button>
      </div>

      {error && <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">{error}</div>}

      {show && (
        <form onSubmit={create} className="card p-6 grid gap-4 md:grid-cols-2">
          <div><label className="label">First name</label><input className="input" value={form.firstName} onChange={e=>setForm({...form,firstName:e.target.value})} required/></div>
          <div><label className="label">Last name</label><input className="input" value={form.lastName} onChange={e=>setForm({...form,lastName:e.target.value})} required/></div>
          <div><label className="label">Email</label><input className="input" type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} required/></div>
          <div><label className="label">Phone</label><input className="input" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})}/></div>
          <div><label className="label">Type</label>
            <select className="input" value={form.personType} onChange={e=>setForm({...form,personType:e.target.value})}>
              <option value="employee">Employee</option><option value="candidate">Candidate</option><option value="contractor">Contractor</option><option value="alumni">Alumni</option>
            </select>
          </div>
          <div className="md:col-span-2 flex gap-3"><button className="btn btn-primary" type="submit">Save person</button><button type="button" className="btn btn-secondary" onClick={()=>setShow(false)}>Cancel</button></div>
        </form>
      )}

      <div className="card overflow-hidden">
        <div className="px-6 py-4 border-b border-[var(--line)] font-medium">All people</div>
        {loading ? <div className="p-6 text-[var(--muted)]">Loading...</div> :
        items.length === 0 ? <div className="p-6 text-[var(--muted)]">No people yet. Add your first person to get started.</div> :
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[var(--surface-2)] text-[var(--muted)]"><tr>
              <th className="text-left px-6 py-3 font-medium">Name</th><th className="text-left px-6 py-3 font-medium">Email</th><th className="text-left px-6 py-3 font-medium">Type</th><th className="text-left px-6 py-3 font-medium">Phone</th>
            </tr></thead>
            <tbody>
              {items.map(p => (
                <tr key={p.id} className="border-t border-[var(--line)]">
                  <td className="px-6 py-4 font-medium">{p.firstName} {p.lastName}</td>
                  <td className="px-6 py-4 text-[var(--muted)]">{p.email}</td>
                  <td className="px-6 py-4"><span className="pill capitalize">{p.personType}</span></td>
                  <td className="px-6 py-4 text-[var(--muted)]">{p.phone || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>}
      </div>
    </div>
  );
}
