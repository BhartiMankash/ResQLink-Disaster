import { useState, useEffect } from "react";
import { api } from "../api";

const statusStyles = { Online: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400", "On Mission": "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400", Offline: "bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-400" };
const statusOptions = ["Online", "On Mission", "Offline"];
const emptyForm = { name: "", sector: "", volunteers: 0, active_volunteers: 0, location: "", status: "Online", contact: "", missions: 0 };

export default function NGOCoordination() {
  const [ngos, setNgos] = useState([]);
  const [missions, setMissions] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [tab, setTab] = useState("ngos");
  const [showModal, setShowModal] = useState(false);
  const [showMissionModal, setShowMissionModal] = useState(false);
  const [showDetail, setShowDetail] = useState(null);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [missionForm, setMissionForm] = useState({ name: "", status: "Pending", progress: 0, volunteers: 0, priority: "medium" });
  const [toast, setToast] = useState("");

  const loadNgos = () => api.getNgos().then(setNgos);
  const loadMissions = () => api.getMissions().then(setMissions);
  useEffect(() => { loadNgos(); loadMissions(); }, []);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(""), 3000); };

  const filteredNgos = ngos
    .filter(n => filter === "All" || n.status === filter)
    .filter(n => n.name.toLowerCase().includes(search.toLowerCase()) || n.sector.toLowerCase().includes(search.toLowerCase()));

  const openCreate = () => { setEditing(null); setForm(emptyForm); setShowModal(true); };
  const openEdit = (n) => { setEditing(n); setForm({ ...n }); setShowModal(true); };

  const handleSaveNgo = async () => {
    if (!form.name.trim()) return;
    if (editing) {
      await api.createNgo({ ...form, id: editing.id });
      showToast("NGO updated!");
    } else {
      await api.createNgo(form);
      showToast("NGO registered!");
    }
    setShowModal(false);
    loadNgos();
  };

  const handleSaveMission = async () => {
    if (!missionForm.name.trim()) return;
    await api.createMission(missionForm);
    showToast("Mission created!");
    setShowMissionModal(false);
    setMissionForm({ name: "", status: "Pending", progress: 0, volunteers: 0, priority: "medium" });
    loadMissions();
  };

  const handleDeleteMission = async (id) => {
    if (!confirm("Delete this mission?")) return;
    await api.deleteMission(id);
    showToast("Mission deleted");
    loadMissions();
  };

  const handleUpdateMissionProgress = async (m, newProgress) => {
    const newStatus = newProgress >= 100 ? "Completed" : newProgress > 0 ? "In Progress" : "Pending";
    await api.updateMission(m.id, { ...m, progress: newProgress, status: newStatus });
    showToast(`Mission "${m.name}" → ${newStatus}`);
    loadMissions();
  };

  return (
    <div className="max-w-7xl mx-auto space-y-10">
      {toast && <div className="fixed top-6 right-6 z-[100] px-6 py-3 bg-green-500 text-white rounded-xl shadow-2xl font-semibold animate-pulse">{toast}</div>}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">NGO Coordination</h1>
          <p className="text-lg text-slate-500 mt-2">Connect NGOs, volunteers, and authorities for unified response</p>
        </div>
        <div className="flex gap-3">
          <button onClick={() => { setMissionForm({ name: "", status: "Pending", progress: 0, volunteers: 0, priority: "medium" }); setShowMissionModal(true); }} className="px-5 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl font-semibold hover:shadow-lg transition">+ New Mission</button>
          <button onClick={openCreate} className="px-6 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl font-semibold hover:shadow-lg transition">+ Register NGO</button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
        {[
          { label: "Total NGOs", value: ngos.length, icon: "🏢", color: "from-blue-500 to-blue-600" },
          { label: "Online", value: ngos.filter(n => n.status === "Online").length, icon: "🟢", color: "from-green-500 to-green-600" },
          { label: "On Mission", value: ngos.filter(n => n.status === "On Mission").length, icon: "🚒", color: "from-orange-500 to-orange-600" },
          { label: "Total Volunteers", value: ngos.reduce((a, n) => a + n.volunteers, 0), icon: "👥", color: "from-purple-500 to-purple-600" },
        ].map((c) => (
          <div key={c.label} className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-100 dark:border-slate-700 hover:shadow-lg transition">
            <div className={`w-12 h-12 bg-gradient-to-br ${c.color} rounded-xl flex items-center justify-center text-xl mb-4`}>{c.icon}</div>
            <p className="text-3xl font-extrabold text-slate-900 dark:text-white">{c.value}</p>
            <p className="text-base text-slate-500 mt-1">{c.label}</p>
          </div>
        ))}
      </div>

      <div className="flex gap-3 border-b border-slate-200 dark:border-slate-700 pb-0">
        <button onClick={() => setTab("ngos")} className={`px-6 py-3 font-semibold text-sm rounded-t-xl transition ${tab === "ngos" ? "bg-white dark:bg-slate-800 text-blue-600 border border-slate-200 dark:border-slate-700 border-b-white dark:border-b-slate-800 -mb-px" : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"}`}>NGOs ({ngos.length})</button>
        <button onClick={() => setTab("missions")} className={`px-6 py-3 font-semibold text-sm rounded-t-xl transition ${tab === "missions" ? "bg-white dark:bg-slate-800 text-blue-600 border border-slate-200 dark:border-slate-700 border-b-white dark:border-b-slate-800 -mb-px" : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"}`}>Missions ({missions.length})</button>
      </div>

      {tab === "ngos" && (
        <>
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="flex gap-3 flex-wrap">
              {["All", "Online", "On Mission", "Offline"].map(f => (
                <button key={f} onClick={() => setFilter(f)} className={`px-5 py-2.5 rounded-xl text-sm font-medium transition ${filter === f ? "bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg" : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700"}`}>{f}</button>
              ))}
            </div>
            <div className="relative w-full sm:w-72">
              <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search NGOs..." className="w-full pl-12 pr-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none text-sm" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredNgos.map((n) => (
              <div key={n.id} className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-100 dark:border-slate-700 hover:shadow-lg transition group">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-lg group-hover:scale-110 transition">{n.name.split(" ").map(w => w[0]).slice(0, 2).join("")}</div>
                    <div>
                      <h3 className="font-bold text-slate-900 dark:text-white text-lg group-hover:text-blue-500 transition">{n.name}</h3>
                      <p className="text-sm text-slate-400">{n.sector}</p>
                    </div>
                  </div>
                  <span className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${statusStyles[n.status]}`}>{n.status}</span>
                </div>
                <div className="grid grid-cols-3 gap-4 mb-5">
                  <div className="text-center p-3 bg-slate-50 dark:bg-slate-700/50 rounded-xl"><p className="text-xl font-bold text-slate-900 dark:text-white">{n.volunteers}</p><p className="text-[11px] text-slate-400 uppercase">Volunteers</p></div>
                  <div className="text-center p-3 bg-slate-50 dark:bg-slate-700/50 rounded-xl"><p className="text-xl font-bold text-green-600">{n.active_volunteers}</p><p className="text-[11px] text-slate-400 uppercase">Active</p></div>
                  <div className="text-center p-3 bg-slate-50 dark:bg-slate-700/50 rounded-xl"><p className="text-xl font-bold text-blue-600">{n.missions}</p><p className="text-[11px] text-slate-400 uppercase">Missions</p></div>
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-500 mb-4">
                  <span>📍</span> {n.location}
                  <span className="mx-1">·</span>
                  <span>📞</span> {n.contact}
                </div>
                <div className="flex gap-2">
                  <button onClick={() => setShowDetail(n)} className="flex-1 py-2.5 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 transition">View Details</button>
                  <button onClick={() => { window.location.href = `tel:${n.contact}`; }} className="flex-1 py-2.5 bg-green-50 dark:bg-green-900/20 hover:bg-green-100 dark:hover:bg-green-900/40 rounded-xl text-sm font-medium text-green-600 dark:text-green-400 transition">📞 Contact</button>
                  <button onClick={() => openEdit(n)} className="px-3 py-2.5 bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/40 rounded-xl text-sm font-medium text-blue-600 dark:text-blue-400 transition">Edit</button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {tab === "missions" && (
        <div className="space-y-4">
          {missions.map(m => {
            const priorityColors = { high: "border-l-red-500", medium: "border-l-yellow-500", low: "border-l-green-500" };
            const statusColors = { "In Progress": "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400", Completed: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400", Pending: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400" };
            return (
              <div key={m.id} className={`bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-100 dark:border-slate-700 border-l-4 ${priorityColors[m.priority]} hover:shadow-lg transition`}>
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white text-lg">{m.name}</h3>
                    <p className="text-sm text-slate-400">{m.volunteers} volunteers assigned · {m.priority} priority</p>
                  </div>
                  <span className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${statusColors[m.status]}`}>{m.status}</span>
                </div>
                <div className="mb-4">
                  <div className="flex justify-between text-sm mb-1.5"><span className="text-slate-500">Progress</span><span className="font-semibold text-slate-700 dark:text-slate-300">{m.progress}%</span></div>
                  <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-2.5 overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-blue-400 to-indigo-600 rounded-full transition-all" style={{ width: `${m.progress}%` }} />
                  </div>
                </div>
                <div className="flex gap-2">
                  {m.status !== "Completed" && (
                    <>
                      {m.progress < 100 && <button onClick={() => handleUpdateMissionProgress(m, Math.min(100, m.progress + 10))} className="px-4 py-2 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 rounded-lg text-xs font-medium hover:bg-green-100 dark:hover:bg-green-900/40 transition">+10% Progress</button>}
                      {m.progress < 100 && <button onClick={() => handleUpdateMissionProgress(m, 100)} className="px-4 py-2 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-lg text-xs font-medium hover:bg-blue-100 dark:hover:bg-blue-900/40 transition">Complete</button>}
                    </>
                  )}
                  <button onClick={() => handleDeleteMission(m.id)} className="px-4 py-2 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-lg text-xs font-medium hover:bg-red-100 dark:hover:bg-red-900/40 transition ml-auto">Delete</button>
                </div>
              </div>
            );
          })}
          {missions.length === 0 && <p className="text-center text-slate-400 py-12">No missions yet. Create one to get started.</p>}
        </div>
      )}

      {showDetail && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowDetail(null)}>
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 max-w-lg w-full shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{showDetail.name}</h2>
              <button onClick={() => setShowDetail(null)} className="w-10 h-10 bg-slate-100 dark:bg-slate-700 rounded-xl flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-600 transition">✕</button>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-xl"><p className="text-xs text-slate-400 uppercase">Sector</p><p className="font-semibold text-slate-900 dark:text-white">{showDetail.sector}</p></div>
                <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-xl"><p className="text-xs text-slate-400 uppercase">Status</p><p className="font-semibold text-slate-900 dark:text-white">{showDetail.status}</p></div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-xl text-center"><p className="text-2xl font-bold text-slate-900 dark:text-white">{showDetail.volunteers}</p><p className="text-xs text-slate-400">Total Volunteers</p></div>
                <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-xl text-center"><p className="text-2xl font-bold text-green-600">{showDetail.active_volunteers}</p><p className="text-xs text-slate-400">Active</p></div>
                <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-xl text-center"><p className="text-2xl font-bold text-blue-600">{showDetail.missions}</p><p className="text-xs text-slate-400">Missions</p></div>
              </div>
              <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-xl"><p className="text-xs text-slate-400 uppercase mb-1">Location</p><p className="text-sm text-slate-700 dark:text-slate-300">{showDetail.location}</p></div>
              <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-xl"><p className="text-xs text-slate-400 uppercase mb-1">Contact</p><p className="text-sm text-slate-700 dark:text-slate-300">{showDetail.contact}</p></div>
              <button onClick={() => { window.location.href = `tel:${showDetail.contact}`; }} className="w-full py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl font-semibold hover:shadow-lg transition">📞 Call NGO</button>
            </div>
          </div>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowModal(false)}>
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 max-w-md w-full shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{editing ? "Edit NGO" : "Register NGO"}</h2>
              <button onClick={() => setShowModal(false)} className="w-10 h-10 bg-slate-100 dark:bg-slate-700 rounded-xl flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-600 transition">✕</button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">NGO Name</label>
                <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Red Cross India" className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-sm outline-none focus:border-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Sector</label>
                <input value={form.sector} onChange={e => setForm({ ...form, sector: e.target.value })} placeholder="e.g. Medical & Relief" className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-sm outline-none focus:border-blue-500" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Location</label>
                  <input value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} placeholder="e.g. Sector 5 HQ" className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-sm outline-none focus:border-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Contact</label>
                  <input value={form.contact} onChange={e => setForm({ ...form, contact: e.target.value })} placeholder="+91-11-23456789" className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-sm outline-none focus:border-blue-500" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Total Volunteers</label>
                  <input type="number" value={form.volunteers} onChange={e => setForm({ ...form, volunteers: +e.target.value })} className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-sm outline-none focus:border-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Active</label>
                  <input type="number" value={form.active_volunteers} onChange={e => setForm({ ...form, active_volunteers: +e.target.value })} className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-sm outline-none focus:border-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Missions</label>
                  <input type="number" value={form.missions} onChange={e => setForm({ ...form, missions: +e.target.value })} className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-sm outline-none focus:border-blue-500" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Status</label>
                <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })} className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-sm outline-none focus:border-blue-500">
                  {statusOptions.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <button onClick={handleSaveNgo} className="w-full py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl font-semibold hover:shadow-lg transition">{editing ? "Update NGO" : "Register NGO"}</button>
            </div>
          </div>
        </div>
      )}

      {showMissionModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowMissionModal(false)}>
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 max-w-md w-full shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Create Mission</h2>
              <button onClick={() => setShowMissionModal(false)} className="w-10 h-10 bg-slate-100 dark:bg-slate-700 rounded-xl flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-600 transition">✕</button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Mission Name</label>
                <input value={missionForm.name} onChange={e => setMissionForm({ ...missionForm, name: e.target.value })} placeholder="e.g. Food Distribution - Sector 12" className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-sm outline-none focus:border-blue-500" />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Volunteers</label>
                  <input type="number" value={missionForm.volunteers} onChange={e => setMissionForm({ ...missionForm, volunteers: +e.target.value })} className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-sm outline-none focus:border-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Priority</label>
                  <select value={missionForm.priority} onChange={e => setMissionForm({ ...missionForm, priority: e.target.value })} className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-sm outline-none focus:border-blue-500">
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Status</label>
                  <select value={missionForm.status} onChange={e => setMissionForm({ ...missionForm, status: e.target.value })} className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-sm outline-none focus:border-blue-500">
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>
              <button onClick={handleSaveMission} className="w-full py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl font-semibold hover:shadow-lg transition">Create Mission</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
