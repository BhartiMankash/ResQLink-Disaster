import { useState, useEffect } from "react";
import { api } from "../api";

const sColors = { critical: "bg-red-500", high: "bg-orange-500", medium: "bg-yellow-500", low: "bg-green-500" };
const sBg = { critical: "bg-red-50 dark:bg-red-500/10 border-red-200 dark:border-red-500/20", high: "bg-orange-50 dark:bg-orange-500/10 border-orange-200 dark:border-orange-500/20", medium: "bg-yellow-50 dark:bg-yellow-500/10 border-yellow-200 dark:border-yellow-500/20", low: "bg-green-50 dark:bg-green-500/10 border-green-200 dark:border-green-500/20" };

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [activity, setActivity] = useState([]);

  useEffect(() => {
    api.getStats().then(setStats);
    api.getAlerts().then(setAlerts);
    api.getActivity().then(setActivity);
  }, []);

  const statCards = stats ? [
    { label: "Active Alerts", value: stats.total_alerts, gradient: "from-red-500 to-red-600", icon: "⚠️" },
    { label: "Affected Areas", value: stats.affected_areas, gradient: "from-orange-500 to-orange-600", icon: "📍" },
    { label: "NGOs Online", value: stats.ngos_online, gradient: "from-green-500 to-green-600", icon: "🏢" },
    { label: "Relief Requests", value: stats.emergency_requests, gradient: "from-blue-500 to-blue-600", icon: "📋" },
  ] : [];

  return (
    <div className="max-w-7xl mx-auto space-y-10">
      <div>
        <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">Admin Dashboard</h1>
        <p className="text-lg text-slate-500 dark:text-slate-400 mt-2">Real-time overview of disaster response operations</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((s) => (
          <div key={s.label} className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-slate-700 hover:shadow-lg transition-all duration-300 hover:-translate-y-1 group cursor-pointer">
            <div className="flex items-center justify-between mb-5">
              <div className={`w-14 h-14 bg-gradient-to-br ${s.gradient} rounded-2xl flex items-center justify-center shadow-lg text-2xl group-hover:scale-110 transition`}>{s.icon}</div>
            </div>
            <p className="text-4xl font-extrabold text-slate-900 dark:text-white">{s.value}</p>
            <p className="text-base text-slate-500 dark:text-slate-400 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 overflow-hidden">
          <div className="p-6 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Active Alerts</h2>
            <button className="text-sm text-red-500 hover:text-red-600 font-semibold">View all</button>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-700">
            {alerts.map((a) => (
              <div key={a.id} className={`p-5 mx-4 my-3 rounded-xl border ${sBg[a.severity]} hover:shadow-md transition cursor-pointer`}>
                <div className="flex items-center gap-4">
                  <span className={`w-3.5 h-3.5 rounded-full shrink-0 ${sColors[a.severity]} animate-pulse`} />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-slate-900 dark:text-white text-base">{a.title}</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{a.description}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs text-slate-400">{a.location}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-100 dark:border-slate-700">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Recent Activity</h2>
          <div className="relative space-y-8 pl-8">
            <div className="absolute left-3 top-3 bottom-3 w-0.5 bg-gradient-to-b from-blue-500 to-indigo-500 rounded-full" />
            {activity.map((a, i) => (
              <div key={i} className="relative">
                <div className={`absolute -left-[22px] w-4 h-4 rounded-full border-2 border-white dark:border-slate-800 ${a.color}`} />
                <p className="text-base font-medium text-slate-700 dark:text-slate-300">{a.action}</p>
                <p className="text-sm text-slate-400 mt-1">{a.target}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-100 dark:border-slate-700">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Quick Actions</h2>
        <div className="flex gap-4">
          <button className="flex-1 bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-white py-4 rounded-xl font-semibold text-base transition-all shadow-lg shadow-red-500/20 hover:shadow-xl hover:-translate-y-0.5">Send Emergency Alert</button>
          <button className="flex-1 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-300 py-4 rounded-xl font-semibold text-base transition">Generate Report</button>
          <button className="flex-1 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-300 py-4 rounded-xl font-semibold text-base transition">View All NGOs</button>
        </div>
      </div>
    </div>
  );
}
