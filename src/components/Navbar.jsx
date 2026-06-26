import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import DarkModeToggle from "./DarkModeToggle";
import Notifications from "./Notifications";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { lang, setLang, t } = useLanguage();
  const navigate = useNavigate();
  const handleLogout = () => { logout(); navigate("/"); };

  return (
    <header className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 sticky top-0 z-40">
      <div className="flex items-center justify-between h-16 px-6">
        <div className="lg:hidden flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-br from-red-500 to-orange-500 rounded-lg flex items-center justify-center">
            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
          </div>
          <span className="font-extrabold text-slate-900 dark:text-white">ResQLink</span>
        </div>

        <div className="hidden lg:block">
          <p className="text-sm text-slate-400">{t("welcome")},</p>
          <p className="font-semibold text-slate-900 dark:text-white">{user?.name}</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <select value={lang} onChange={(e) => setLang(e.target.value)} className="appearance-none px-4 py-2 pr-8 bg-slate-100 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-200 outline-none cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-600 transition">
              <option value="en">English</option>
              <option value="hi">हिन्दी</option>
              <option value="ta">தமிழ்</option>
            </select>
            <svg className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
          </div>
          <Notifications />
          <DarkModeToggle />
          <div className="hidden sm:flex items-center gap-2 bg-slate-100 dark:bg-slate-700 px-3 py-1.5 rounded-full">
            <span className={`w-2 h-2 rounded-full ${user?.role === "admin" ? "bg-red-500" : user?.role === "ngo" ? "bg-blue-500" : "bg-green-500"}`} />
            <span className="text-xs font-medium text-slate-600 dark:text-slate-300 capitalize">{user?.role}</span>
          </div>
          <button onClick={handleLogout} className="flex items-center gap-2 text-slate-500 hover:text-red-500 transition px-3 py-2 rounded-xl hover:bg-red-50 dark:hover:bg-red-500/10 text-sm font-medium">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
            {t("logout")}
          </button>
        </div>
      </div>
    </header>
  );
}
