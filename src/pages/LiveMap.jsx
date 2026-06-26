import { useState, useEffect, useRef } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { api } from "../api";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

const severityColors = { critical: "#ef4444", high: "#f97316", medium: "#eab308", low: "#22c55e" };
const severityBg = { critical: "bg-red-500", high: "bg-orange-500", medium: "bg-yellow-500", low: "bg-green-500" };

const markerPositions = {
  "Sector 7": [28.62, 77.21],
  "Industrial Area": [28.61, 77.23],
  "All Sectors": [28.63, 77.22],
  "Hill Area": [28.65, 77.25],
};

function createIcon(color) {
  return L.divIcon({
    className: "",
    html: `<div style="width:20px;height:20px;background:${color};border:3px solid white;border-radius:50%;box-shadow:0 2px 6px rgba(0,0,0,0.3);"></div>`,
    iconSize: [20, 20],
    iconAnchor: [10, 10],
  });
}

function FitBounds({ alerts }) {
  const map = useMap();
  useEffect(() => {
    if (alerts.length > 0) {
      const coords = alerts.map(a => markerPositions[a.location] || [28.63, 77.22]);
      map.fitBounds(coords, { padding: [50, 50] });
    }
  }, [alerts, map]);
  return null;
}

export default function LiveMap() {
  const [alerts, setAlerts] = useState([]);
  const [filter, setFilter] = useState("All");

  useEffect(() => { api.getAlerts().then(setAlerts); }, []);

  const filters = ["All", "critical", "high", "medium", "low"];
  const filtered = filter === "All" ? alerts : alerts.filter(a => a.severity === filter);

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <div>
        <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">Live Map</h1>
        <p className="text-lg text-slate-500 dark:text-slate-400 mt-2">Real-time disaster monitoring and response coordination</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 overflow-hidden" style={{ height: "520px" }}>
          <MapContainer center={[28.63, 77.22]} zoom={13} style={{ height: "100%", width: "100%" }} zoomControl={true}>
            <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            <FitBounds alerts={filtered} />
            {filtered.map(a => {
              const pos = markerPositions[a.location] || [28.63 + Math.random() * 0.02, 77.22 + Math.random() * 0.02];
              return (
                <Marker key={a.id} position={pos} icon={createIcon(severityColors[a.severity])}>
                  <Popup>
                    <div style={{ minWidth: "180px" }}>
                      <p style={{ fontWeight: 700, marginBottom: "4px" }}>{a.title}</p>
                      <p style={{ fontSize: "12px", color: "#666", marginBottom: "4px" }}>{a.description}</p>
                      <p style={{ fontSize: "11px", color: "#999" }}>{a.location} &middot; {a.severity}</p>
                    </div>
                  </Popup>
                </Marker>
              );
            })}
          </MapContainer>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 overflow-hidden">
          <div className="p-5 border-b border-slate-100 dark:border-slate-700">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Active Alerts</h2>
            <p className="text-sm text-slate-400 mt-1">{alerts.length} alerts total</p>
          </div>
          <div className="flex gap-2 p-4 flex-wrap">
            {filters.map(f => (
              <button key={f} onClick={() => setFilter(f)} className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition ${filter === f ? "bg-blue-500 text-white" : "bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400"}`}>{f}</button>
            ))}
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-700 max-h-80 overflow-y-auto">
            {filtered.map(a => (
              <div key={a.id} className="p-4 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition cursor-pointer">
                <div className="flex items-start gap-3">
                  <span className={`w-3 h-3 rounded-full mt-1.5 shrink-0 ${severityBg[a.severity]} animate-pulse`} />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-slate-900 dark:text-white text-sm">{a.title}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{a.description}</p>
                    <p className="text-xs text-slate-400 mt-1">{a.location}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
