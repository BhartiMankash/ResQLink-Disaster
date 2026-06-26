import { useState, useEffect } from "react";
import { api } from "../api";

export default function AIPrediction() {
  const [predictions, setPredictions] = useState([]);
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState("All");

  useEffect(() => { api.getPredictions().then(setPredictions); }, []);

  const types = ["All", ...new Set(predictions.map(p => p.type))];
  const filtered = filter === "All" ? predictions : predictions.filter(p => p.type === filter);

  const getRiskColor = (risk) => {
    if (risk >= 80) return "from-red-500 to-red-600";
    if (risk >= 60) return "from-orange-500 to-orange-600";
    if (risk >= 40) return "from-yellow-500 to-yellow-600";
    return "from-green-500 to-green-600";
  };

  const getRiskLabel = (risk) => {
    if (risk >= 80) return "Critical";
    if (risk >= 60) return "High";
    if (risk >= 40) return "Moderate";
    return "Low";
  };

  const getRiskActions = (type, risk) => {
    const actions = {
      Flood: ["Evacuate low-lying areas immediately", "Deploy sandbags to vulnerable points", "Open flood shelters on standby", "Issue public warning via SMS/radio"],
      Fire: ["Pre-position fire trucks in the zone", "Evacuate nearby chemical storage", "Clear ventilation systems", "Issue industrial lockdown order"],
      Earthquake: ["Inspect all old buildings for cracks", "Prepare search & rescue teams", "Stockpile medical supplies", "Run community drill exercises"],
      Landslide: ["Evacuate hill-side settlements", "Close affected roads immediately", "Deploy heavy machinery for clearing", "Monitor soil moisture continuously"],
      Cyclone: ["Secure all coastal structures", "Complete evacuation of shoreline", "Stockpile 72-hour food & water", "Activate emergency communication"],
    };
    const base = actions[type] || ["Assess situation on ground", "Coordinate with local authorities", "Prepare response teams", "Monitor conditions closely"];
    if (risk >= 80) return base;
    if (risk >= 60) return base.slice(0, 3);
    return base.slice(0, 2);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-10">
      <div>
        <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">AI Prediction</h1>
        <p className="text-lg text-slate-500 mt-2">Machine learning powered disaster risk assessment and forecasting</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
        {[
          { label: "Total Predictions", value: predictions.length, icon: "🧠", color: "from-purple-500 to-purple-600" },
          { label: "Critical Risk", value: predictions.filter(p => p.risk >= 80).length, icon: "🔴", color: "from-red-500 to-red-600" },
          { label: "High Risk Areas", value: predictions.filter(p => p.risk >= 60 && p.risk < 80).length, icon: "⚠️", color: "from-orange-500 to-orange-600" },
          { label: "Rising Trends", value: predictions.filter(p => p.trend === "rising").length, icon: "📈", color: "from-yellow-500 to-yellow-600" },
        ].map((c) => (
          <div key={c.label} className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-100 dark:border-slate-700 hover:shadow-lg transition">
            <div className={`w-12 h-12 bg-gradient-to-br ${c.color} rounded-xl flex items-center justify-center text-xl mb-4`}>{c.icon}</div>
            <p className="text-3xl font-extrabold text-slate-900 dark:text-white">{c.value}</p>
            <p className="text-base text-slate-500 mt-1">{c.label}</p>
          </div>
        ))}
      </div>

      <div className="flex gap-3 flex-wrap">
        {types.map(t => (
          <button key={t} onClick={() => setFilter(t)} className={`px-5 py-2.5 rounded-xl text-sm font-medium transition ${filter === t ? "bg-gradient-to-r from-purple-500 to-indigo-600 text-white shadow-lg" : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700"}`}>{t}</button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filtered.map(p => (
          <div key={p.id} onClick={() => setSelected(p)} className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-100 dark:border-slate-700 hover:shadow-lg transition cursor-pointer group">
            <div className="flex items-start justify-between mb-5">
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white text-lg group-hover:text-purple-500 transition">{p.region}</h3>
                <p className="text-sm text-slate-400 mt-1">{p.type} Risk</p>
              </div>
              <span className={`px-3 py-1 rounded-lg text-xs font-semibold ${p.trend === "rising" ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" : p.trend === "falling" ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" : "bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-400"}`}>
                {p.trend === "rising" ? "↑ Rising" : p.trend === "falling" ? "↓ Falling" : "→ Stable"}
              </span>
            </div>

            <div className="mb-5">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-slate-500">Risk Level</span>
                <span className="font-bold text-slate-900 dark:text-white">{p.risk}%</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-4 overflow-hidden">
                <div className={`h-full bg-gradient-to-r ${getRiskColor(p.risk)} rounded-full transition-all`} style={{ width: `${p.risk}%` }} />
              </div>
              <p className={`text-xs mt-2 font-semibold ${p.risk >= 80 ? "text-red-500" : p.risk >= 60 ? "text-orange-500" : p.risk >= 40 ? "text-yellow-500" : "text-green-500"}`}>{getRiskLabel(p.risk)}</p>
            </div>

            {p.rainfall && p.rainfall !== "N/A" && (
              <div className="flex items-center gap-2 text-sm text-slate-500 mb-3">
                <span>🌧️</span> {p.rainfall}
              </div>
            )}

            <div className="flex flex-wrap gap-1.5">
              {p.factors.slice(0, 2).map((f, i) => (
                <span key={i} className="px-2.5 py-0.5 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400 rounded-lg text-xs">{f}</span>
              ))}
              {p.factors.length > 2 && <span className="px-2.5 py-0.5 bg-slate-100 dark:bg-slate-700 text-slate-400 rounded-lg text-xs">+{p.factors.length - 2} more</span>}
            </div>
          </div>
        ))}
      </div>

      {selected && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setSelected(null)}>
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 max-w-lg w-full shadow-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{selected.region}</h2>
                <p className="text-sm text-slate-400">{selected.type} Risk Assessment</p>
              </div>
              <button onClick={() => setSelected(null)} className="w-10 h-10 bg-slate-100 dark:bg-slate-700 rounded-xl flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-600 transition">✕</button>
            </div>
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-xl">
                  <p className="text-xs text-slate-400 uppercase mb-1">Risk Level</p>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white">{selected.risk}%</p>
                </div>
                <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-xl">
                  <p className="text-xs text-slate-400 uppercase mb-1">Trend</p>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white capitalize">{selected.trend}</p>
                </div>
              </div>

              <div>
                <p className="text-sm text-slate-500 mb-2">Risk Meter</p>
                <div className="flex items-center gap-3">
                  <div className="flex-1 bg-slate-100 dark:bg-slate-700 rounded-full h-4 overflow-hidden">
                    <div className={`h-full bg-gradient-to-r ${getRiskColor(selected.risk)} rounded-full`} style={{ width: `${selected.risk}%` }} />
                  </div>
                  <span className={`text-sm font-bold ${selected.risk >= 80 ? "text-red-500" : selected.risk >= 60 ? "text-orange-500" : selected.risk >= 40 ? "text-yellow-500" : "text-green-500"}`}>{getRiskLabel(selected.risk)}</span>
                </div>
              </div>

              {selected.rainfall && selected.rainfall !== "N/A" && (
                <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
                  <p className="text-xs text-blue-400 uppercase mb-1">Rainfall Forecast</p>
                  <p className="text-sm font-semibold text-blue-700 dark:text-blue-300">{selected.rainfall}</p>
                </div>
              )}

              <div>
                <p className="text-sm text-slate-500 mb-2">Contributing Factors</p>
                <div className="space-y-2">
                  {selected.factors.map((f, i) => (
                    <div key={i} className="flex items-center gap-2 p-3 bg-slate-50 dark:bg-slate-700/50 rounded-xl">
                      <span className="text-red-500 font-bold">•</span>
                      <span className="text-sm text-slate-700 dark:text-slate-300">{f}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-sm text-slate-500 mb-2">Recommended Actions</p>
                <div className="space-y-2">
                  {getRiskActions(selected.type, selected.risk).map((a, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 bg-green-50 dark:bg-green-900/20 rounded-xl">
                      <span className="w-6 h-6 bg-green-500 text-white rounded-full flex items-center justify-center text-xs font-bold shrink-0">{i + 1}</span>
                      <span className="text-sm text-green-700 dark:text-green-300">{a}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
