import { useState, useEffect } from "react";
import { api } from "../api";

const riskStyles = {
  Critical: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  High: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
  Moderate: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
  Low: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
};
const riskColors = { Critical: "#ef4444", High: "#f97316", Moderate: "#eab308", Low: "#22c55e" };
const riskOptions = ["Critical", "High", "Moderate", "Low"];
const emptyForm = { name: "", risk: "Low", color: "#22c55e", zone_type: "", population: 0, evacuated: 0, agencies: [] };

export default function DisasterHeatmap() {
  const [zones, setZones] = useState([]);
  const [filter, setFilter] = useState("All");
  const [selectedZone, setSelectedZone] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [toast, setToast] = useState("");

  const load = () => api.getZones().then(setZones);
  useEffect(() => { load(); }, []);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(""), 3000); };

  const filters = ["All", "Critical", "High", "Moderate", "Low"];
  const filtered = filter === "All" ? zones : zones.filter(z => z.risk === filter);
  const totalPop = zones.reduce((a, z) => a + z.population, 0);
  const totalEvac = zones.reduce((a, z) => a + z.evacuated, 0);

  const openCreate = () => { setEditing(null); setForm(emptyForm); setShowModal(true); };
  const openEdit = (z) => {
    setEditing(z);
    setForm({ ...z, agencies: Array.isArray(z.agencies) ? z.agencies : JSON.parse(z.agencies || "[]"), color: z.color || riskColors[z.risk] || "#6b7280" });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.name.trim()) return;
    const data = { ...form, color: form.color || riskColors[form.risk] || "#6b7280" };
    if (editing) {
      await api.updateZone(editing.id, data);
      showToast("Zone updated!");
    } else {
      await api.createZone(data);
      showToast("Zone created!");
    }
    setShowModal(false);
    load();
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this zone?")) return;
    await api.deleteZone(id);
    showToast("Zone deleted");
    load();
  };

  const getRiskIcon = (risk) => {
    if (risk === "Critical") return "🔴";
    if (risk === "High") return "🟠";
    if (risk === "Moderate") return "🟡";
    return "🟢";
  };

  return (
    <div className="max-w-7xl mx-auto space-y-10">
      {toast && <div className="fixed top-6 right-6 z-[100] px-6 py-3 bg-green-500 text-white rounded-xl shadow-2xl font-semibold animate-pulse">{toast}</div>}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">Disaster Heatmap</h1>
          <p className="text-lg text-slate-500 mt-2">Color-coded zones showing risk levels and safe areas</p>
        </div>
        <button onClick={openCreate} className="px-6 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl font-semibold hover:shadow-lg transition">+ Add Zone</button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
        {[
          { label: "Critical Zones", value: zones.filter(z => z.risk === "Critical").length, color: "from-red-500 to-red-600" },
          { label: "High Risk", value: zones.filter(z => z.risk === "High").length, color: "from-orange-500 to-orange-600" },
          { label: "Moderate Risk", value: zones.filter(z => z.risk === "Moderate").length, color: "from-yellow-500 to-yellow-600" },
          { label: "Safe Zones", value: zones.filter(z => z.risk === "Low").length, color: "from-green-500 to-green-600" },
        ].map((c) => (
          <div key={c.label} className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-100 dark:border-slate-700 hover:shadow-lg transition">
            <div className={`w-12 h-12 bg-gradient-to-br ${c.color} rounded-xl flex items-center justify-center mb-4`}>
              <div className="w-5 h-5 rounded-full bg-white/80" />
            </div>
            <p className="text-3xl font-extrabold text-slate-900 dark:text-white">{c.value}</p>
            <p className="text-base text-slate-500 mt-1">{c.label}</p>
          </div>
        ))}
      </div>

      {totalPop > 0 && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-100 dark:border-slate-700">
          <h3 className="font-bold text-slate-900 dark:text-white mb-3">Evacuation Progress</h3>
          <div className="flex justify-between text-sm mb-2"><span className="text-slate-500">{totalEvac.toLocaleString()} evacuated of {totalPop.toLocaleString()}</span><span className="font-bold text-slate-900 dark:text-white">{Math.round((totalEvac / totalPop) * 100)}%</span></div>
          <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-4 overflow-hidden">
            <div className="h-full bg-gradient-to-r from-green-400 to-green-600 rounded-full transition-all" style={{ width: `${(totalEvac / totalPop) * 100}%` }} />
          </div>
        </div>
      )}

      <div className="flex gap-3 flex-wrap">
        {filters.map(f => (
          <button key={f} onClick={() => setFilter(f)} className={`px-5 py-2.5 rounded-xl text-sm font-medium transition ${filter === f ? "bg-gradient-to-r from-red-500 to-orange-500 text-white shadow-lg" : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700"}`}>{f}</button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filtered.map((z) => {
          const agencies = Array.isArray(z.agencies) ? z.agencies : JSON.parse(z.agencies || "[]");
          const pct = z.population > 0 ? Math.round((z.evacuated / z.population) * 100) : 0;
          return (
            <div key={z.id} className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 hover:shadow-lg transition overflow-hidden group">
              <div className="h-2.5" style={{ background: z.color }} />
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{getRiskIcon(z.risk)}</span>
                    <div>
                      <h3 className="font-bold text-slate-900 dark:text-white text-lg group-hover:text-red-500 transition">{z.name}</h3>
                      <p className="text-sm text-slate-400 mt-0.5">{z.zone_type}</p>
                    </div>
                  </div>
                  <span className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${riskStyles[z.risk]}`}>{z.risk}</span>
                </div>
                {z.population > 0 && (
                  <div className="space-y-2 mb-5">
                    <div className="flex justify-between text-base"><span className="text-slate-500">Population Affected</span><span className="font-semibold text-slate-700 dark:text-slate-300">{z.population.toLocaleString()}</span></div>
                    <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-3 overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-green-400 to-green-600 rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                    <p className="text-sm text-slate-400">{z.evacuated.toLocaleString()} evacuated ({pct}%)</p>
                  </div>
                )}
                <div className="flex flex-wrap gap-2 mb-5">
                  {agencies.map(a => (
                    <span key={a} className="px-3 py-1 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400 rounded-lg text-xs font-medium">{a}</span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <button onClick={() => setSelectedZone(z)} className="flex-1 py-2.5 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 transition">Details</button>
                  <button onClick={() => openEdit(z)} className="px-3 py-2.5 bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/40 rounded-xl text-sm font-medium text-blue-600 dark:text-blue-400 transition">Edit</button>
                  <button onClick={() => handleDelete(z.id)} className="px-3 py-2.5 bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/40 rounded-xl text-sm font-medium text-red-600 dark:text-red-400 transition">Delete</button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {selectedZone && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setSelectedZone(null)}>
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 max-w-lg w-full shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{selectedZone.name}</h2>
              <button onClick={() => setSelectedZone(null)} className="w-10 h-10 bg-slate-100 dark:bg-slate-700 rounded-xl flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-600 transition">✕</button>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-xl"><p className="text-xs text-slate-400 uppercase">Risk Level</p><p className="font-semibold text-slate-900 dark:text-white">{selectedZone.risk}</p></div>
                <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-xl"><p className="text-xs text-slate-400 uppercase">Zone Type</p><p className="font-semibold text-slate-900 dark:text-white">{selectedZone.zone_type}</p></div>
              </div>
              {selectedZone.population > 0 && (
                <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-xl">
                  <p className="text-xs text-slate-400 uppercase mb-2">Evacuation Status</p>
                  <div className="flex justify-between text-sm mb-1"><span>{selectedZone.evacuated.toLocaleString()} / {selectedZone.population.toLocaleString()}</span><span className="font-bold">{Math.round((selectedZone.evacuated / selectedZone.population) * 100)}%</span></div>
                  <div className="w-full bg-slate-200 dark:bg-slate-600 rounded-full h-3 overflow-hidden"><div className="h-full bg-gradient-to-r from-green-400 to-green-600 rounded-full" style={{ width: `${(selectedZone.evacuated / selectedZone.population) * 100}%` }} /></div>
                </div>
              )}
              <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-xl">
                <p className="text-xs text-slate-400 uppercase mb-2">Agencies Assigned</p>
                <div className="flex flex-wrap gap-2">
                  {(Array.isArray(selectedZone.agencies) ? selectedZone.agencies : JSON.parse(selectedZone.agencies || "[]")).map(a => (
                    <span key={a} className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded-lg text-xs font-medium">{a}</span>
                  ))}
                </div>
              </div>
              <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-xl">
                <p className="text-xs text-slate-400 uppercase mb-2">Color Code</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg border-2 border-white shadow" style={{ background: selectedZone.color }} />
                  <span className="text-sm text-slate-700 dark:text-slate-300">{selectedZone.color}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowModal(false)}>
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 max-w-lg w-full shadow-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{editing ? "Edit Zone" : "Add Zone"}</h2>
              <button onClick={() => setShowModal(false)} className="w-10 h-10 bg-slate-100 dark:bg-slate-700 rounded-xl flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-600 transition">✕</button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Zone Name</label>
                <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Sector 7 Riverside" className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-sm outline-none focus:border-blue-500" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Risk Level</label>
                  <select value={form.risk} onChange={e => setForm({ ...form, risk: e.target.value, color: riskColors[e.target.value] })} className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-sm outline-none focus:border-blue-500">
                    {riskOptions.map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Zone Type</label>
                  <input value={form.zone_type} onChange={e => setForm({ ...form, zone_type: e.target.value })} placeholder="e.g. Flood Zone" className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-sm outline-none focus:border-blue-500" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Population</label>
                  <input type="number" value={form.population} onChange={e => setForm({ ...form, population: +e.target.value })} className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-sm outline-none focus:border-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Evacuated</label>
                  <input type="number" value={form.evacuated} onChange={e => setForm({ ...form, evacuated: +e.target.value })} className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-sm outline-none focus:border-blue-500" />
                </div>
              </div>
              <button onClick={handleSave} className="w-full py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl font-semibold hover:shadow-lg transition">{editing ? "Update Zone" : "Create Zone"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
