import { useState } from "react";

const disasterTypes = [
  { type: "Flood", count: 42, trend: "+12%", color: "from-blue-500 to-blue-600" },
  { type: "Fire", count: 28, trend: "+5%", color: "from-orange-500 to-orange-600" },
  { type: "Earthquake", count: 15, trend: "-3%", color: "from-red-500 to-red-600" },
  { type: "Landslide", count: 19, trend: "+8%", color: "from-yellow-500 to-yellow-600" },
  { type: "Cyclone", count: 11, trend: "-2%", color: "from-purple-500 to-purple-600" },
];

const monthlyData = [
  { month: "Jan", disasters: 18, responses: 16, resources: 850 },
  { month: "Feb", disasters: 22, responses: 20, resources: 920 },
  { month: "Mar", disasters: 35, responses: 30, resources: 1200 },
  { month: "Apr", disasters: 28, responses: 25, resources: 1100 },
  { month: "May", disasters: 42, responses: 38, resources: 1500 },
  { month: "Jun", disasters: 55, responses: 48, resources: 2100 },
];

const ngos = [
  { name: "Red Cross India", missions: 120, volunteers: 340, rating: 4.8 },
  { name: "SEEDS India", missions: 85, volunteers: 210, rating: 4.6 },
  { name: "Team Baleno", missions: 62, volunteers: 150, rating: 4.5 },
  { name: "HelpAge India", missions: 95, volunteers: 280, rating: 4.7 },
  { name: "Doctors For You", missions: 78, volunteers: 190, rating: 4.9 },
];

const barMax = Math.max(...monthlyData.map((d) => d.disasters));

export default function AnalyticsDashboard() {
  const [period, setPeriod] = useState("6 Months");

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold text-slate-900 dark:text-white">Analytics Dashboard</h1><p className="text-sm text-slate-500 mt-1">Disaster trends, response performance, and resource usage</p></div>
        <select value={period} onChange={(e) => setPeriod(e.target.value)} className="px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium">
          <option>1 Month</option><option>3 Months</option><option>6 Months</option><option>1 Year</option>
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        {[
          { label: "Total Disasters", value: "156", change: "+18%", up: true, color: "from-red-500 to-red-600" },
          { label: "Response Rate", value: "94.2%", change: "+3.1%", up: true, color: "from-green-500 to-green-600" },
          { label: "Lives Saved", value: "5,240", change: "+12%", up: true, color: "from-blue-500 to-blue-600" },
          { label: "Resources Used", value: "7,670", change: "+22%", up: true, color: "from-purple-500 to-purple-600" },
        ].map((c) => (
          <div key={c.label} className="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-slate-100 dark:border-slate-700 hover:shadow-lg transition">
            <div className={`w-10 h-10 bg-gradient-to-br ${c.color} rounded-xl flex items-center justify-center mb-3`}>
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
            </div>
            <p className="text-2xl font-bold text-slate-900 dark:text-white">{c.value}</p>
            <p className="text-sm text-slate-500">{c.label}</p>
            <p className={`text-xs font-semibold mt-1 ${c.up ? "text-green-500" : "text-red-500"}`}>{c.change} vs last period</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-100 dark:border-slate-700">
          <h3 className="font-bold text-slate-900 dark:text-white mb-6">Monthly Trend</h3>
          <div className="flex items-end gap-3 h-48">
            {monthlyData.map((d) => (
              <div key={d.month} className="flex-1 flex flex-col items-center gap-2">
                <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">{d.disasters}</span>
                <div className="w-full bg-gradient-to-t from-blue-500 to-indigo-500 rounded-t-lg transition-all hover:from-blue-600 hover:to-indigo-600" style={{ height: `${(d.disasters / barMax) * 100}%` }} />
                <span className="text-xs text-slate-400 font-medium">{d.month}</span>
              </div>
            ))}
          </div>
          <div className="flex justify-center gap-6 mt-4 text-xs text-slate-500">
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-blue-500" /> Disasters</span>
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-green-500" /> Responses</span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-100 dark:border-slate-700">
          <h3 className="font-bold text-slate-900 dark:text-white mb-6">Disaster Type Distribution</h3>
          <div className="space-y-4">
            {disasterTypes.map((d) => (
              <div key={d.type}>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="font-medium text-slate-700 dark:text-slate-300">{d.type}</span>
                  <span className="text-slate-500">{d.count} <span className={`text-xs font-semibold ${d.trend.startsWith("+") ? "text-red-500" : "text-green-500"}`}>{d.trend}</span></span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-3 overflow-hidden">
                  <div className={`h-full bg-gradient-to-r ${d.color} rounded-full transition-all`} style={{ width: `${(d.count / Math.max(...disasterTypes.map((x) => x.count))) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-100 dark:border-slate-700">
          <h3 className="font-bold text-slate-900 dark:text-white mb-4">NGO Performance</h3>
          <div className="space-y-3">
            {ngos.map((n, i) => (
              <div key={n.name} className="flex items-center gap-4 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700/50 transition">
                <span className="w-7 h-7 bg-slate-100 dark:bg-slate-700 rounded-lg flex items-center justify-center text-xs font-bold text-slate-500">{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{n.name}</p>
                  <p className="text-xs text-slate-400">{n.missions} missions · {n.volunteers} volunteers</p>
                </div>
                <div className="flex items-center gap-1 text-sm font-semibold text-yellow-500">
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                  {n.rating}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-100 dark:border-slate-700">
          <h3 className="font-bold text-slate-900 dark:text-white mb-4">Response Timeline</h3>
          <div className="relative space-y-6 pl-6">
            <div className="absolute left-2 top-2 bottom-2 w-0.5 bg-gradient-to-b from-blue-500 to-indigo-500 rounded-full" />
            {[
              { time: "2 min ago", event: "SOS alert triggered in Sector 7", status: "active" },
              { time: "15 min ago", event: "NGO team dispatched to Industrial Area", status: "info" },
              { time: "1 hour ago", event: "Shelter capacity warning - Sector 8", status: "warning" },
              { time: "2 hours ago", event: "500 food packets delivered to Sector 5", status: "success" },
              { time: "3 hours ago", event: "AI flood prediction updated for Riverside", status: "info" },
              { time: "5 hours ago", event: "Fire outbreak contained in Warehouse District", status: "success" },
            ].map((t, i) => (
              <div key={i} className="relative">
                <div className={`absolute -left-[18px] w-3 h-3 rounded-full border-2 border-white dark:border-slate-800 ${
                  t.status === "active" ? "bg-red-500 animate-pulse" : t.status === "warning" ? "bg-yellow-500" : t.status === "success" ? "bg-green-500" : "bg-blue-500"
                }`} />
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{t.event}</p>
                <p className="text-xs text-slate-400 mt-0.5">{t.time}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
