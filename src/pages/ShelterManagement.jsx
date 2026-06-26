import { useState, useEffect } from "react";
import { api } from "../api";

const statusColors = { Active: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400", "Near Full": "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400", Full: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400", Empty: "bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300" };
const typeOptions = ["Primary", "Secondary", "Relief Camp", "Temporary", "Medical"];
const facilityOptions = ["Food", "Water", "Medical", "Power", "Blankets", "Sanitation", "Communication", "Childcare"];
const emptyForm = { name: "", type: "Primary", total_capacity: 0, occupied: 0, facilities: [], status: "Active", address: "", lat: 28.63, lng: 77.22 };

export default function ShelterManagement() {
  const [shelters, setShelters] = useState([]);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [showDetail, setShowDetail] = useState(null);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [toast, setToast] = useState("");

  const load = () => api.getShelters().then(setShelters);
  useEffect(() => { load(); }, []);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(""), 3000); };

  const types = ["All", ...new Set(shelters.map(s => s.type))];
  const filtered = shelters
    .filter(s => filter === "All" || s.type === filter)
    .filter(s => s.name.toLowerCase().includes(search.toLowerCase()) || s.address.toLowerCase().includes(search.toLowerCase()));
  const totalCap = shelters.reduce((a, s) => a + s.total_capacity, 0);
  const totalOcc = shelters.reduce((a, s) => a + s.occupied, 0);

  const openCreate = () => { setEditing(null); setForm(emptyForm); setShowModal(true); };
  const openEdit = (s) => {
    setEditing(s);
    setForm({ ...s, facilities: Array.isArray(s.facilities) ? s.facilities : JSON.parse(s.facilities || "[]") });
    setShowModal(true);
  };
  const toggleFacility = (f) => {
    setForm(prev => ({ ...prev, facilities: prev.facilities.includes(f) ? prev.facilities.filter(x => x !== f) : [...prev.facilities, f] }));
  };

  const handleSave = async () => {
    if (!form.name.trim()) return;
    if (editing) {
      await api.updateShelter(editing.id, form);
      showToast("Shelter updated!");
    } else {
      await api.createShelter(form);
      showToast("Shelter created!");
    }
    setShowModal(false);
    load();
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this shelter?")) return;
    await api.deleteShelter(id);
    showToast("Shelter deleted");
    load();
  };

  const getDirections = (s) => {
    window.open(`https://www.google.com/maps/dir/?api=1&destination=${s.lat},${s.lng}`, "_blank");
  };

  return (
    <div className="max-w-7xl mx-auto space-y-10">
      {toast && <div className="fixed top-6 right-6 z-[100] px-6 py-3 bg-green-500 text-white rounded-xl shadow-2xl font-semibold animate-pulse">{toast}</div>}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">Shelter Management</h1>
          <p className="text-lg text-slate-500 mt-2">Track availability, capacity, and occupancy in real-time</p>
        </div>
        <button onClick={openCreate} className="px-6 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl font-semibold hover:shadow-lg transition">+ Add Shelter</button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
        {[
          { label: "Total Shelters", value: shelters.length, icon: "🏫", color: "from-blue-500 to-blue-600" },
          { label: "Total Capacity", value: totalCap.toLocaleString(), icon: "👥", color: "from-purple-500 to-purple-600" },
          { label: "Currently Occupied", value: totalOcc.toLocaleString(), icon: "🏠", color: "from-orange-500 to-orange-600" },
          { label: "Available Spots", value: (totalCap - totalOcc).toLocaleString(), icon: "✅", color: "from-green-500 to-green-600" },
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
          {types.map((t) => (
            <button key={t} onClick={() => setFilter(t)} className={`px-5 py-2.5 rounded-xl text-sm font-medium transition ${filter === t ? "bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg" : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 hover:border-blue-400"}`}>{t}</button>
          ))}
        </div>
        <div className="relative w-full sm:w-72">
          <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search shelters..." className="w-full pl-12 pr-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none text-sm" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filtered.map((s) => {
          const pct = s.total_capacity > 0 ? Math.round((s.occupied / s.total_capacity) * 100) : 0;
          const facilities = Array.isArray(s.facilities) ? s.facilities : JSON.parse(s.facilities || "[]");
          return (
            <div key={s.id} className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-100 dark:border-slate-700 hover:shadow-lg transition group">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white text-lg group-hover:text-blue-500 transition">{s.name}</h3>
                  <p className="text-sm text-slate-400 mt-1">{s.type} &middot; {s.address}</p>
                </div>
                <span className={`px-3 py-1 rounded-lg text-xs font-semibold ${statusColors[s.status]}`}>{s.status}</span>
              </div>
              <div className="space-y-3 mb-5">
                <div className="flex justify-between text-base"><span className="text-slate-500">Occupancy</span><span className="font-semibold text-slate-700 dark:text-slate-300">{s.occupied}/{s.total_capacity} ({pct}%)</span></div>
                <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-3 overflow-hidden">
                  <div className={`h-full rounded-full transition-all ${pct >= 95 ? "bg-red-500" : pct >= 75 ? "bg-yellow-500" : "bg-green-500"}`} style={{ width: `${pct}%` }} />
                </div>
              </div>
              <div className="flex flex-wrap gap-2 mb-5">
                {facilities.map((f) => (
                  <span key={f} className="px-3 py-1 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400 rounded-lg text-xs font-medium">{f}</span>
                ))}
              </div>
              <div className="flex gap-2">
                <button onClick={() => setShowDetail(s)} className="flex-1 py-2.5 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 transition">Details</button>
                <button onClick={() => getDirections(s)} className="flex-1 py-2.5 bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/40 rounded-xl text-sm font-medium text-blue-600 dark:text-blue-400 transition">Directions</button>
                <button onClick={() => openEdit(s)} className="px-3 py-2.5 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 transition">Edit</button>
                <button onClick={() => handleDelete(s.id)} className="px-3 py-2.5 bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/40 rounded-xl text-sm font-medium text-red-600 dark:text-red-400 transition">Del</button>
              </div>
            </div>
          );
        })}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowModal(false)}>
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 max-w-lg w-full shadow-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{editing ? "Edit Shelter" : "Add Shelter"}</h2>
              <button onClick={() => setShowModal(false)} className="w-10 h-10 bg-slate-100 dark:bg-slate-700 rounded-xl flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-600 transition">✕</button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Shelter Name</label>
                <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Sector 5 Community Hall" className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-sm outline-none focus:border-blue-500" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Type</label>
                  <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-sm outline-none focus:border-blue-500">
                    {typeOptions.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Status</label>
                  <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })} className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-sm outline-none focus:border-blue-500">
                    {Object.keys(statusColors).map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Address</label>
                <input value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} placeholder="Full address" className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-sm outline-none focus:border-blue-500" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Total Capacity</label>
                  <input type="number" value={form.total_capacity} onChange={e => setForm({ ...form, total_capacity: +e.target.value })} className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-sm outline-none focus:border-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Currently Occupied</label>
                  <input type="number" value={form.occupied} onChange={e => setForm({ ...form, occupied: +e.target.value })} className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-sm outline-none focus:border-blue-500" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Latitude</label>
                  <input type="number" step="0.001" value={form.lat} onChange={e => setForm({ ...form, lat: +e.target.value })} className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-sm outline-none focus:border-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Longitude</label>
                  <input type="number" step="0.001" value={form.lng} onChange={e => setForm({ ...form, lng: +e.target.value })} className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-sm outline-none focus:border-blue-500" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Facilities</label>
                <div className="flex flex-wrap gap-2">
                  {facilityOptions.map(f => (
                    <button key={f} type="button" onClick={() => toggleFacility(f)} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${form.facilities.includes(f) ? "bg-blue-500 text-white" : "bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-600"}`}>{f}</button>
                  ))}
                </div>
              </div>
              <button onClick={handleSave} className="w-full py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl font-semibold hover:shadow-lg transition">{editing ? "Update Shelter" : "Create Shelter"}</button>
            </div>
          </div>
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
                <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-xl"><p className="text-xs text-slate-400 uppercase">Type</p><p className="font-semibold text-slate-900 dark:text-white">{showDetail.type}</p></div>
                <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-xl"><p className="text-xs text-slate-400 uppercase">Status</p><p className="font-semibold text-slate-900 dark:text-white">{showDetail.status}</p></div>
              </div>
              <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-xl">
                <p className="text-xs text-slate-400 uppercase mb-2">Occupancy</p>
                <div className="flex justify-between text-sm mb-1"><span className="text-slate-500">{showDetail.occupied} / {showDetail.total_capacity}</span><span className="font-bold">{showDetail.total_capacity > 0 ? Math.round((showDetail.occupied / showDetail.total_capacity) * 100) : 0}%</span></div>
                <div className="w-full bg-slate-200 dark:bg-slate-600 rounded-full h-3 overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full" style={{ width: `${showDetail.total_capacity > 0 ? (showDetail.occupied / showDetail.total_capacity) * 100 : 0}%` }} />
                </div>
              </div>
              <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-xl">
                <p className="text-xs text-slate-400 uppercase mb-2">Address</p>
                <p className="text-sm text-slate-700 dark:text-slate-300">{showDetail.address}</p>
              </div>
              <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-xl">
                <p className="text-xs text-slate-400 uppercase mb-2">Coordinates</p>
                <p className="text-sm text-slate-700 dark:text-slate-300">{showDetail.lat}, {showDetail.lng}</p>
              </div>
              <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-xl">
                <p className="text-xs text-slate-400 uppercase mb-2">Facilities</p>
                <div className="flex flex-wrap gap-2">
                  {(Array.isArray(showDetail.facilities) ? showDetail.facilities : JSON.parse(showDetail.facilities || "[]")).map(f => (
                    <span key={f} className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded-lg text-xs font-medium">{f}</span>
                  ))}
                </div>
              </div>
              <button onClick={() => { setShowDetail(null); getDirections(showDetail); }} className="w-full py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl font-semibold hover:shadow-lg transition">Get Directions</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
