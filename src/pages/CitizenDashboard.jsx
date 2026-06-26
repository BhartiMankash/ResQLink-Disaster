import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { api } from "../api";

const eTypes = [
  { value: "medical", label: "Medical Help", icon: "🩺", color: "red" },
  { value: "food", label: "Food & Water", icon: "🍲", color: "blue" },
  { value: "rescue", label: "Rescue Needed", icon: "🚒", color: "orange" },
  { value: "shelter", label: "Need Shelter", icon: "🏠", color: "green" },
];

const safetyTips = [
  "Stay away from flood waters - 6 inches can knock you down",
  "Keep emergency supplies ready: water, food, first aid",
  "Know your nearest evacuation route",
  "Keep phone charged and emergency contacts handy",
];

export default function CitizenDashboard() {
  const { user } = useAuth();
  const [shelters, setShelters] = useState([]);
  const [showRequest, setShowRequest] = useState(false);
  const [requestType, setRequestType] = useState("medical");
  const [description, setDescription] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => { api.getShelters().then(setShelters); }, []);

  const submitRequest = async (e) => {
    e.preventDefault();
    await api.createEmergency({ user_id: user?.id || 1, type: requestType, description });
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 4000);
    setShowRequest(false);
    setRequestType("medical");
    setDescription("");
  };

  return (
    <div className="max-w-7xl mx-auto space-y-10">
      <div>
        <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">Citizen Dashboard</h1>
        <p className="text-lg text-slate-500 mt-2">Access emergency services and find shelters</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <button onClick={() => setShowRequest(!showRequest)} className="bg-gradient-to-br from-red-500 to-orange-500 text-white p-7 rounded-2xl shadow-lg shadow-red-500/20 transition-all hover:shadow-xl hover:shadow-red-500/30 hover:-translate-y-1 text-left group">
          <div className="text-4xl mb-4 group-hover:scale-110 transition">🚨</div>
          <p className="font-bold text-2xl">Emergency Request</p>
          <p className="text-base text-red-100 mt-2">Get immediate help</p>
        </button>
        <button onClick={() => alert("Nearest shelter: " + (shelters[0]?.name || "N/A"))} className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white p-7 rounded-2xl shadow-lg shadow-blue-500/20 transition-all hover:shadow-xl hover:shadow-blue-500/30 hover:-translate-y-1 text-left group">
          <div className="text-4xl mb-4 group-hover:scale-110 transition">📍</div>
          <p className="font-bold text-2xl">Find Shelter</p>
          <p className="text-base text-blue-100 mt-2">{shelters.length} shelters nearby</p>
        </button>
        <div className="bg-gradient-to-br from-green-500 to-emerald-600 text-white p-7 rounded-2xl shadow-lg shadow-green-500/20">
          <div className="text-4xl mb-4">🛡️</div>
          <p className="font-bold text-2xl">Safety Status</p>
          <p className="text-base text-green-100 mt-2">You are in a safe zone</p>
        </div>
      </div>

      {submitted && (
        <div className="bg-green-50 dark:bg-green-500/10 border border-green-200 dark:border-green-500/30 text-green-700 dark:text-green-400 px-6 py-4 rounded-2xl flex items-center gap-3 shadow-sm">
          <span className="text-xl">✅</span>
          <p className="text-base font-medium">Emergency request submitted! Help is on the way.</p>
        </div>
      )}

      {showRequest && (
        <form onSubmit={submitRequest} className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-slate-100 dark:border-slate-700 p-8 max-w-2xl">
          <h2 className="font-bold text-slate-900 dark:text-white text-2xl mb-6">Emergency Request</h2>
          <div className="grid grid-cols-2 gap-4 mb-6">
            {eTypes.map(t => (
              <button key={t.value} type="button" onClick={() => setRequestType(t.value)} className={`flex items-center gap-4 p-5 rounded-2xl border-2 transition-all text-left ${requestType === t.value ? `border-${t.color}-500 bg-${t.color}-50 dark:bg-${t.color}-500/10 shadow-md` : "border-slate-100 dark:border-slate-600 hover:border-slate-200"}`}>
                <span className="text-2xl">{t.icon}</span>
                <span className={`text-base font-semibold ${requestType === t.value ? `text-${t.color}-700 dark:text-${t.color}-400` : "text-slate-600 dark:text-slate-300"}`}>{t.label}</span>
              </button>
            ))}
          </div>
          <textarea className="w-full px-5 py-4 rounded-2xl border border-slate-200 dark:border-slate-600 dark:bg-slate-700 dark:text-white focus:border-red-500 focus:ring-2 focus:ring-red-500/20 outline-none transition text-base" placeholder="Describe your situation..." rows={4} value={description} onChange={(e) => setDescription(e.target.value)} required />
          <div className="flex gap-4 mt-6">
            <button type="submit" className="flex-1 bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-white px-6 py-4 rounded-2xl font-semibold text-base transition shadow-lg shadow-red-500/20">Submit Request</button>
            <button type="button" onClick={() => setShowRequest(false)} className="px-6 py-4 rounded-2xl font-semibold text-base text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 transition">Cancel</button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Nearest Shelters</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {shelters.map(s => {
              const pct = Math.round((s.occupied / s.total_capacity) * 100);
              return (
                <div key={s.id} className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-6 hover:shadow-lg transition-all hover:-translate-y-1">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <p className="font-bold text-slate-900 dark:text-white text-lg">{s.name}</p>
                      <p className="text-base text-slate-400 mt-1">{s.address}</p>
                    </div>
                  </div>
                  <div className="mb-5">
                    <div className="flex justify-between text-base mb-2"><span className="text-slate-500">Occupancy</span><span className="font-semibold text-slate-700 dark:text-slate-300">{s.occupied}/{s.total_capacity}</span></div>
                    <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-3.5">
                      <div className={`h-3.5 rounded-full transition-all ${pct > 80 ? "bg-gradient-to-r from-red-400 to-red-600" : pct > 50 ? "bg-gradient-to-r from-yellow-400 to-orange-500" : "bg-gradient-to-r from-green-400 to-green-600"}`} style={{ width: `${pct}%` }} />
                    </div>
                    <p className={`text-sm mt-2 font-semibold ${pct > 80 ? "text-red-500" : pct > 50 ? "text-yellow-500" : "text-green-500"}`}>{pct > 80 ? "Almost full" : pct > 50 ? "Filling up" : "Available"}</p>
                  </div>
                  <button className="w-full bg-slate-900 dark:bg-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 text-white py-3 rounded-xl text-base font-semibold transition">Get Directions</button>
                </div>
              );
            })}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-6 h-fit">
          <h3 className="font-bold text-slate-900 dark:text-white text-xl mb-6">Safety Tips</h3>
          <div className="space-y-4">
            {safetyTips.map((tip, i) => (
              <div key={i} className="flex items-start gap-3 p-4 bg-slate-50 dark:bg-slate-700/50 rounded-xl">
                <span className="text-lg shrink-0">✅</span>
                <p className="text-base text-slate-600 dark:text-slate-300">{tip}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
