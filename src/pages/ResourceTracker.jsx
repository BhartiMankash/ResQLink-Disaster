import { useState, useEffect } from "react";
import { api } from "../api";

const statusStyles = { Adequate: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400", Low: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400", Critical: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" };
const emptyForm = { name: "", unit: "units", stock: 0, distributed: 0, allocated: 0, status: "Adequate", icon: "📦" };

export default function ResourceTracker() {
  const [resources, setResources] = useState([]);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [showDistModal, setShowDistModal] = useState(null);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [distAmount, setDistAmount] = useState(0);
  const [toast, setToast] = useState("");

  const load = () => api.getResources().then(setResources);
  useEffect(() => { load(); }, []);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(""), 3000); };

  const filtered = resources.filter(r => r.name.toLowerCase().includes(search.toLowerCase()));
  const totalStock = resources.reduce((a, r) => a + r.stock, 0);
  const totalDistributed = resources.reduce((a, r) => a + r.distributed, 0);
  const totalAllocated = resources.reduce((a, r) => a + r.allocated, 0);
  const totalRemaining = totalStock - totalDistributed;

  const openCreate = () => { setEditing(null); setForm(emptyForm); setShowModal(true); };
  const openEdit = (r) => { setEditing(r); setForm({ ...r }); setShowModal(true); };

  const handleSave = async () => {
    if (!form.name.trim()) return;
    if (editing) {
      await api.updateResource(editing.id, form);
      showToast("Resource updated!");
    } else {
      await api.createResource(form);
      showToast("Resource added!");
    }
    setShowModal(false);
    load();
  };

  const handleDelete = async (id) => {
    if (!confirm("Remove this resource?")) return;
    await api.deleteResource(id);
    showToast("Resource removed");
    load();
  };

  const openDistribute = (r) => { setDistAmount(0); setShowDistModal(r); };

  const handleDistribute = async () => {
    if (distAmount <= 0) return;
    const remaining = showDistModal.stock - showDistModal.distributed;
    const actual = Math.min(distAmount, remaining);
    const newDist = showDistModal.distributed + actual;
    const newStatus = (showDistModal.stock - newDist) < showDistModal.stock * 0.15 ? "Critical" : (showDistModal.stock - newDist) < showDistModal.stock * 0.3 ? "Low" : "Adequate";
    await api.updateResource(showDistModal.id, { ...showDistModal, distributed: newDist, status: newStatus });
    showToast(`Distributed ${actual} ${showDistModal.unit} of ${showDistModal.name}`);
    setShowDistModal(null);
    load();
  };

  const autoStatus = (stock, distributed) => {
    const rem = stock - distributed;
    if (rem < stock * 0.15) return "Critical";
    if (rem < stock * 0.3) return "Low";
    return "Adequate";
  };

  return (
    <div className="max-w-7xl mx-auto space-y-10">
      {toast && <div className="fixed top-6 right-6 z-[100] px-6 py-3 bg-green-500 text-white rounded-xl shadow-2xl font-semibold animate-pulse">{toast}</div>}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">Resource Tracker</h1>
          <p className="text-lg text-slate-500 mt-2">Monitor food, water, medicine, and relief supplies</p>
        </div>
        <button onClick={openCreate} className="px-6 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl font-semibold hover:shadow-lg transition">+ Add Resource</button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
        {[
          { label: "Total Stock", value: totalStock.toLocaleString(), icon: "📦", color: "from-blue-500 to-blue-600" },
          { label: "Distributed", value: totalDistributed.toLocaleString(), icon: "🚚", color: "from-green-500 to-green-600" },
          { label: "Allocated", value: totalAllocated.toLocaleString(), icon: "⏳", color: "from-yellow-500 to-yellow-600" },
          { label: "Remaining", value: totalRemaining.toLocaleString(), icon: "📊", color: "from-purple-500 to-purple-600" },
        ].map((c) => (
          <div key={c.label} className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-100 dark:border-slate-700 hover:shadow-lg transition">
            <div className={`w-12 h-12 bg-gradient-to-br ${c.color} rounded-xl flex items-center justify-center text-xl mb-4`}>{c.icon}</div>
            <p className="text-3xl font-extrabold text-slate-900 dark:text-white">{c.value}</p>
            <p className="text-base text-slate-500 mt-1">{c.label}</p>
          </div>
        ))}
      </div>

      <div className="relative max-w-md">
        <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search resources..." className="w-full pl-12 pr-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none text-sm" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filtered.map((r) => {
          const pct = r.stock > 0 ? Math.round((r.distributed / r.stock) * 100) : 0;
          const remaining = r.stock - r.distributed;
          return (
            <div key={r.id} className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-100 dark:border-slate-700 hover:shadow-lg transition group">
              <div className="flex items-start justify-between mb-5">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-700 dark:to-slate-600 rounded-xl flex items-center justify-center text-2xl group-hover:scale-110 transition">{r.icon}</div>
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white text-lg">{r.name}</h3>
                    <p className="text-sm text-slate-400">{r.stock.toLocaleString()} {r.unit} total</p>
                  </div>
                </div>
                <span className={`px-3 py-1 rounded-lg text-xs font-semibold ${statusStyles[r.status]}`}>{r.status}</span>
              </div>
              <div className="space-y-3 mb-5">
                <div>
                  <div className="flex justify-between text-sm mb-1.5"><span className="text-slate-500">Distributed</span><span className="font-semibold text-slate-700 dark:text-slate-300">{pct}%</span></div>
                  <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-3 overflow-hidden">
                    <div className={`h-full rounded-full transition-all ${r.status === "Critical" ? "bg-red-500" : r.status === "Low" ? "bg-yellow-500" : "bg-green-500"}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Remaining: <span className="font-semibold text-slate-700 dark:text-slate-300">{remaining.toLocaleString()}</span></span>
                  <span className="text-slate-500">Allocated: <span className="font-semibold text-slate-700 dark:text-slate-300">{r.allocated.toLocaleString()}</span></span>
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => openDistribute(r)} className="flex-1 py-2.5 bg-green-50 dark:bg-green-900/20 hover:bg-green-100 dark:hover:bg-green-900/40 rounded-xl text-sm font-medium text-green-600 dark:text-green-400 transition">Distribute</button>
                <button onClick={() => openEdit(r)} className="px-3 py-2.5 bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/40 rounded-xl text-sm font-medium text-blue-600 dark:text-blue-400 transition">Edit</button>
                <button onClick={() => handleDelete(r.id)} className="px-3 py-2.5 bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/40 rounded-xl text-sm font-medium text-red-600 dark:text-red-400 transition">Delete</button>
              </div>
            </div>
          );
        })}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowModal(false)}>
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 max-w-md w-full shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{editing ? "Edit Resource" : "Add Resource"}</h2>
              <button onClick={() => setShowModal(false)} className="w-10 h-10 bg-slate-100 dark:bg-slate-700 rounded-xl flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-600 transition">✕</button>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Name</label>
                  <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Food Packets" className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-sm outline-none focus:border-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Unit</label>
                  <input value={form.unit} onChange={e => setForm({ ...form, unit: e.target.value })} placeholder="e.g. packets" className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-sm outline-none focus:border-blue-500" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Stock</label>
                  <input type="number" value={form.stock} onChange={e => setForm({ ...form, stock: +e.target.value })} className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-sm outline-none focus:border-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Distributed</label>
                  <input type="number" value={form.distributed} onChange={e => setForm({ ...form, distributed: +e.target.value })} className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-sm outline-none focus:border-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Allocated</label>
                  <input type="number" value={form.allocated} onChange={e => setForm({ ...form, allocated: +e.target.value })} className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-sm outline-none focus:border-blue-500" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Icon</label>
                <input value={form.icon} onChange={e => setForm({ ...form, icon: e.target.value })} className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-sm outline-none focus:border-blue-500" />
              </div>
              <button onClick={handleSave} className="w-full py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl font-semibold hover:shadow-lg transition">{editing ? "Update Resource" : "Add Resource"}</button>
            </div>
          </div>
        </div>
      )}

      {showDistModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowDistModal(null)}>
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 max-w-md w-full shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Distribute {showDistModal.name}</h2>
              <button onClick={() => setShowDistModal(null)} className="w-10 h-10 bg-slate-100 dark:bg-slate-700 rounded-xl flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-600 transition">✕</button>
            </div>
            <div className="space-y-4">
              <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-xl">
                <div className="flex justify-between text-sm"><span className="text-slate-500">Total Stock</span><span className="font-semibold">{showDistModal.stock.toLocaleString()}</span></div>
                <div className="flex justify-between text-sm"><span className="text-slate-500">Already Distributed</span><span className="font-semibold">{showDistModal.distributed.toLocaleString()}</span></div>
                <div className="flex justify-between text-sm"><span className="text-slate-500">Available</span><span className="font-bold text-green-600">{(showDistModal.stock - showDistModal.distributed).toLocaleString()}</span></div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Amount to Distribute</label>
                <input type="number" min={0} max={showDistModal.stock - showDistModal.distributed} value={distAmount} onChange={e => setDistAmount(+e.target.value)} className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-sm outline-none focus:border-blue-500" />
              </div>
              <button onClick={handleDistribute} disabled={distAmount <= 0} className="w-full py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl font-semibold hover:shadow-lg transition disabled:opacity-50 disabled:cursor-not-allowed">Confirm Distribution</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
