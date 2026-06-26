import { useState, useEffect } from "react";
import { api } from "../api";

const sc = { Active: "bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-400", "On Mission": "bg-yellow-100 text-yellow-700 dark:bg-yellow-500/20 dark:text-yellow-400", Available: "bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400", "In Progress": "bg-yellow-100 text-yellow-700 dark:bg-yellow-500/20 dark:text-yellow-400", Completed: "bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-400", Pending: "bg-slate-100 text-slate-600 dark:bg-slate-600 dark:text-slate-300" };
const prColor = { high: "bg-red-500", medium: "bg-yellow-500", low: "bg-green-500" };

export default function NGODashboard() {
  const [tab, setTab] = useState("missions");
  const [volunteers, setVolunteers] = useState([]);
  const [resources, setResources] = useState([]);
  const [missions, setMissions] = useState([]);

  useEffect(() => {
    api.getVolunteers().then(setVolunteers);
    api.getResources().then(setResources);
    api.getMissions().then(setMissions);
  }, []);

  return (
    <div className="max-w-7xl mx-auto space-y-10">
      <div>
        <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">NGO Dashboard</h1>
        <p className="text-lg text-slate-500 dark:text-slate-400 mt-2">Coordinate volunteers, resources, and missions</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {[
          { label: "Active Volunteers", value: volunteers.filter(v => v.status === "Active").length, gradient: "from-green-500 to-emerald-600", icon: "👥" },
          { label: "Active Missions", value: missions.filter(m => m.status === "In Progress").length, gradient: "from-yellow-500 to-orange-500", icon: "🚒" },
          { label: "Resources", value: resources.length, gradient: "from-blue-500 to-indigo-600", icon: "📦" },
        ].map((s) => (
          <div key={s.label} className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-slate-700 hover:shadow-lg transition-all hover:-translate-y-1">
            <div className="flex items-center gap-5">
              <div className={`w-14 h-14 bg-gradient-to-br ${s.gradient} rounded-2xl flex items-center justify-center shadow-lg text-2xl`}>{s.icon}</div>
              <div>
                <p className="text-4xl font-extrabold text-slate-900 dark:text-white">{s.value}</p>
                <p className="text-base text-slate-500 dark:text-slate-400 mt-1">{s.label}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex gap-2 border-b border-slate-200 dark:border-slate-700 pb-px">
        {["missions", "volunteers", "resources"].map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`px-8 py-3.5 text-base font-semibold rounded-t-xl transition-all capitalize ${tab === t ? "bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 border-b-white dark:border-b-slate-800 text-slate-900 dark:text-white -mb-px shadow-sm" : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"}`}>{t}</button>
        ))}
      </div>

      {tab === "missions" && (
        <div className="space-y-5">
          {missions.map((m) => (
            <div key={m.id} className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-slate-700 hover:shadow-md transition">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-4">
                  <div className={`w-2.5 h-10 rounded-full ${prColor[m.priority]}`} />
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white text-lg">{m.name}</p>
                    <p className="text-base text-slate-400 mt-1">{m.volunteers} volunteers assigned</p>
                  </div>
                </div>
                <span className={`text-sm font-semibold px-4 py-2 rounded-full ${sc[m.status]}`}>{m.status}</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-3">
                <div className={`h-3 rounded-full transition-all duration-500 ${m.progress === 100 ? "bg-gradient-to-r from-green-400 to-green-600" : m.progress > 0 ? "bg-gradient-to-r from-blue-400 to-blue-600" : "bg-slate-300"}`} style={{ width: `${m.progress}%` }} />
              </div>
              <div className="flex justify-between items-center mt-3">
                <p className="text-sm text-slate-400">{m.progress}% complete</p>
                <p className="text-sm text-slate-400">Priority: <span className={`font-semibold ${m.priority === "high" ? "text-red-500" : m.priority === "medium" ? "text-yellow-500" : "text-green-500"}`}>{m.priority}</span></p>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "volunteers" && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead><tr className="text-left text-sm text-slate-400 uppercase tracking-wider bg-slate-50 dark:bg-slate-700/50">
                <th className="px-8 py-5">Volunteer</th><th className="px-8 py-5">Status</th><th className="px-8 py-5">Location</th><th className="px-8 py-5">Phone</th>
              </tr></thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                {volunteers.map((v) => (
                  <tr key={v.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition">
                    <td className="px-8 py-5"><div className="flex items-center gap-4"><div className="w-12 h-12 bg-gradient-to-br from-slate-200 to-slate-300 dark:from-slate-600 dark:to-slate-500 rounded-xl flex items-center justify-center text-base font-bold text-slate-600 dark:text-white">{v.name.split(" ").map(n => n[0]).join("")}</div><div><p className="font-semibold text-slate-900 dark:text-white text-base">{v.name}</p></div></div></td>
                    <td className="px-8 py-5"><span className={`text-sm font-semibold px-4 py-2 rounded-full ${sc[v.status]}`}>{v.status}</span></td>
                    <td className="px-8 py-5 text-base text-slate-600 dark:text-slate-300">{v.location}</td>
                    <td className="px-8 py-5 text-base text-slate-500">{v.phone}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "resources" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {resources.map((r) => {
            const pct = Math.round((r.distributed / r.stock) * 100);
            return (
              <div key={r.id} className="bg-white dark:bg-slate-800 rounded-2xl p-7 shadow-sm border border-slate-100 dark:border-slate-700 hover:shadow-md transition">
                <div className="flex items-center gap-5 mb-6">
                  <div className="text-4xl">{r.icon}</div>
                  <div className="flex-1">
                    <p className="font-bold text-slate-900 dark:text-white text-xl">{r.name}</p>
                    <p className="text-base text-slate-400 mt-1">{r.distributed.toLocaleString()} of {r.stock.toLocaleString()} distributed</p>
                  </div>
                  <p className="text-3xl font-extrabold text-slate-900 dark:text-white">{pct}%</p>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-3.5">
                  <div className={`h-3.5 rounded-full transition-all duration-700 ${pct > 80 ? "bg-gradient-to-r from-red-400 to-red-600" : pct > 50 ? "bg-gradient-to-r from-yellow-400 to-orange-500" : "bg-gradient-to-r from-green-400 to-green-600"}`} style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
