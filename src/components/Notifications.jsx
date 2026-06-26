import { useState, useEffect } from "react";
import { api } from "../api";

const typeStyles = { alert: "bg-red-500", info: "bg-blue-500", warning: "bg-yellow-500", success: "bg-green-500" };

export default function Notifications() {
  const [open, setOpen] = useState(false);
  const [notifs, setNotifs] = useState([]);

  useEffect(() => { api.getNotifications().then(setNotifs); }, []);

  const unread = notifs.filter(n => !n.read).length;

  const markAllRead = async () => {
    await api.markNotificationsRead();
    setNotifs(n => n.map(x => ({ ...x, read: 1 })));
  };

  return (
    <div className="relative">
      <button onClick={() => setOpen(!open)} className="relative p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 transition">
        <svg className="w-5 h-5 text-slate-500 dark:text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
        {unread > 0 && <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">{unread}</span>}
      </button>

      {open && (
        <div className="absolute right-0 top-12 w-96 max-w-[calc(100vw-2rem)] bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 z-50 overflow-hidden">
          <div className="p-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
            <h3 className="font-bold text-slate-900 dark:text-white">Notifications</h3>
            {unread > 0 && <button onClick={markAllRead} className="text-xs text-blue-500 hover:text-blue-600 font-medium">Mark all read</button>}
          </div>
          <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-700">
            {notifs.map(n => (
              <div key={n.id} className={`p-4 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition cursor-pointer ${!n.read ? "bg-blue-50/50 dark:bg-blue-500/5" : ""}`}>
                <div className="flex items-start gap-3">
                  <span className={`w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 ${typeStyles[n.type]} ${!n.read ? "animate-pulse" : ""}`} />
                  <div className="min-w-0 flex-1">
                    <p className={`text-sm font-semibold ${!n.read ? "text-slate-900 dark:text-white" : "text-slate-600 dark:text-slate-300"}`}>{n.title}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{n.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
