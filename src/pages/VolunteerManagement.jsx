import { useState, useEffect } from "react";
import { api } from "../api";

const statusStyles = {
  Active: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  "On Mission": "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  "Off Duty": "bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-400",
};

const skillOptions = ["First Aid", "Driving", "Cooking", "Logistics", "Rescue", "Swimming", "Medical", "Communication", "Heavy Lifting", "Counseling", "Childcare", "Search & Rescue"];
const statusOptions = ["Active", "On Mission", "Off Duty"];
const emptyForm = { name: "", phone: "", skills: [], status: "Active", missions: 0, location: "" };

export default function VolunteerManagement() {
  const [volunteers, setVolunteers] = useState([]);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [toast, setToast] = useState("");

  const load = () => api.getVolunteers().then(setVolunteers);
  useEffect(() => { load(); }, []);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(""), 3000); };

  const filters = ["All", "Active", "On Mission", "Off Duty"];
  const filtered = volunteers
    .filter(v => filter === "All" || v.status === filter)
    .filter(v => v.name.toLowerCase().includes(search.toLowerCase()) || v.location.toLowerCase().includes(search.toLowerCase()));

  const openCreate = () => { setEditing(null); setForm(emptyForm); setShowModal(true); };
  const openEdit = (v) => { setEditing(v); setForm({ ...v, skills: Array.isArray(v.skills) ? v.skills : JSON.parse(v.skills || "[]") }); setShowModal(true); };

  const toggleSkill = (skill) => {
    setForm(f => ({ ...f, skills: f.skills.includes(skill) ? f.skills.filter(s => s !== skill) : [...f.skills, skill] }));
  };

  const handleSave = async () => {
    if (!form.name.trim()) return;
    if (editing) {
      await api.updateVolunteer(editing.id, form);
      showToast("Volunteer updated!");
    } else {
      await api.createVolunteer(form);
      showToast("Volunteer registered!");
    }
    setShowModal(false);
    load();
  };

  const handleDelete = async (id) => {
    if (!confirm("Remove this volunteer?")) return;
    await api.deleteVolunteer(id);
    showToast("Volunteer removed");
    load();
  };

  const handleStatusToggle = async (v) => {
    const next = v.status === "Active" ? "On Mission" : v.status === "On Mission" ? "Off Duty" : "Active";
    await api.updateVolunteer(v.id, { ...v, status: next });
    showToast(`${v.name} → ${next}`);
    load();
  };

  return (
    <div className="max-w-7xl mx-auto space-y-10">
      {toast && <div className="fixed top-6 right-6 z-[100] px-6 py-3 bg-green-500 text-white rounded-xl shadow-2xl font-semibold animate-pulse">{toast}</div>}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">Volunteer Management</h1>
          <p className="text-lg text-slate-500 mt-2">Register, manage, and assign volunteers for disaster response</p>
        </div>
        <button onClick={openCreate} className="px-6 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl font-semibold hover:shadow-lg transition">+ Register Volunteer</button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
        {[
          { label: "Total Registered", value: volunteers.length, icon: "👥", color: "from-blue-500 to-blue-600" },
          { label: "Currently Active", value: volunteers.filter(v => v.status === "Active").length, icon: "✅", color: "from-green-500 to-green-600" },
          { label: "On Mission", value: volunteers.filter(v => v.status === "On Mission").length, icon: "🚒", color: "from-orange-500 to-orange-600" },
          { label: "Total Missions", value: volunteers.reduce((a, v) => a + v.missions, 0), icon: "📊", color: "from-purple-500 to-purple-600" },
        ].map((c) => (
          <div key={c.label} className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-100 dark:border-slate-700 hover:shadow-lg transition">
            <div className={`w-12 h-12 bg-gradient-to-br ${c.color} rounded-xl flex items-center justify-center text-xl mb-4`}>{c.icon}</div>
            <p className="text-3xl font-extrabold text-slate-900 dark:text-white">{c.value}</p>
            <p className="text-base text-slate-500 mt-1">{c.label}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex gap-3 flex-wrap">
          {filters.map(f => (
            <button key={f} onClick={() => setFilter(f)} className={`px-5 py-2.5 rounded-xl text-sm font-medium transition ${filter === f ? "bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg" : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700"}`}>{f}</button>
          ))}
        </div>
        <div className="relative w-full sm:w-72">
          <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search volunteers..." className="w-full pl-12 pr-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none text-sm" />
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-700/50">
                <th className="text-left px-8 py-5 font-semibold text-slate-600 dark:text-slate-300">Volunteer</th>
                <th className="text-left px-8 py-5 font-semibold text-slate-600 dark:text-slate-300">Skills</th>
                <th className="text-left px-8 py-5 font-semibold text-slate-600 dark:text-slate-300">Missions</th>
                <th className="text-left px-8 py-5 font-semibold text-slate-600 dark:text-slate-300">Location</th>
                <th className="text-left px-8 py-5 font-semibold text-slate-600 dark:text-slate-300">Status</th>
                <th className="text-left px-8 py-5 font-semibold text-slate-600 dark:text-slate-300">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
              {filtered.map(v => {
                const skills = Array.isArray(v.skills) ? v.skills : JSON.parse(v.skills || "[]");
                return (
                  <tr key={v.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition">
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-4">
                        <div className="w-11 h-11 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-bold text-sm">{v.name.split(" ").map(n => n[0]).join("")}</div>
                        <div><p className="font-semibold text-slate-900 dark:text-white">{v.name}</p><p className="text-xs text-slate-400">{v.phone}</p></div>
                      </div>
                    </td>
                    <td className="px-8 py-5"><div className="flex flex-wrap gap-1.5">{skills.map(s => <span key={s} className="px-2.5 py-0.5 bg-slate-100 dark:bg-slate-700 rounded-lg text-xs text-slate-600 dark:text-slate-400">{s}</span>)}</div></td>
                    <td className="px-8 py-5"><span className="font-bold text-slate-900 dark:text-white text-base">{v.missions}</span></td>
                    <td className="px-8 py-5"><span className="text-slate-600 dark:text-slate-400">{v.location}</span></td>
                    <td className="px-8 py-5">
                      <button onClick={() => handleStatusToggle(v)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer hover:opacity-80 transition ${statusStyles[v.status]}`}>{v.status}</button>
                    </td>
                    <td className="px-8 py-5">
                      <div className="flex gap-2">
                        <button onClick={() => openEdit(v)} className="px-3 py-1.5 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-lg text-xs font-medium hover:bg-blue-100 dark:hover:bg-blue-900/40 transition">Edit</button>
                        <button onClick={() => handleDelete(v.id)} className="px-3 py-1.5 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-lg text-xs font-medium hover:bg-red-100 dark:hover:bg-red-900/40 transition">Delete</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && <tr><td colSpan={6} className="px-8 py-12 text-center text-slate-400">No volunteers found</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowModal(false)}>
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 max-w-lg w-full shadow-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{editing ? "Edit Volunteer" : "Register Volunteer"}</h2>
              <button onClick={() => setShowModal(false)} className="w-10 h-10 bg-slate-100 dark:bg-slate-700 rounded-xl flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-600 transition">✕</button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Full Name</label>
                <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Rahul Kumar" className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-sm outline-none focus:border-blue-500" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Phone</label>
                  <input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="+91-9876543210" className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-sm outline-none focus:border-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Location</label>
                  <input value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} placeholder="e.g. Sector 5" className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-sm outline-none focus:border-blue-500" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Status</label>
                <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })} className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-sm outline-none focus:border-blue-500">
                  {statusOptions.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Skills</label>
                <div className="flex flex-wrap gap-2">
                  {skillOptions.map(s => (
                    <button key={s} type="button" onClick={() => toggleSkill(s)} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${form.skills.includes(s) ? "bg-blue-500 text-white" : "bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-600"}`}>{s}</button>
                  ))}
                </div>
              </div>
              <button onClick={handleSave} className="w-full py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl font-semibold hover:shadow-lg transition">{editing ? "Update Volunteer" : "Register Volunteer"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
