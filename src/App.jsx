import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { LanguageProvider } from "./context/LanguageContext";
import ProtectedRoute from "./components/ProtectedRoute";
import SOSButton from "./components/SOSButton";
import AIChat from "./components/AIChat";
import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";
import Login from "./pages/Login";
import AdminDashboard from "./pages/AdminDashboard";
import NGODashboard from "./pages/NGODashboard";
import CitizenDashboard from "./pages/CitizenDashboard";
import LiveMap from "./pages/LiveMap";
import AIPrediction from "./pages/AIPrediction";
import Reports from "./pages/Reports";
import ShelterManagement from "./pages/ShelterManagement";
import VolunteerManagement from "./pages/VolunteerManagement";
import ResourceTracker from "./pages/ResourceTracker";
import DisasterHeatmap from "./pages/DisasterHeatmap";
import NGOCoordination from "./pages/NGOCoordination";

function DashboardLayout({ children }) {
  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-900">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar />
        <main className="flex-1 p-6 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}

function AppRoutes() {
  const { user } = useAuth();

  const wrap = (component, roles) => (
    <ProtectedRoute allowedRoles={roles}>
      <DashboardLayout>{component}</DashboardLayout>
    </ProtectedRoute>
  );

  return (
    <>
      <Routes>
        <Route path="/" element={user ? <Navigate to={`/${user.role}`} replace /> : <Login />} />
        <Route path="/admin" element={wrap(<AdminDashboard />, ["admin"])} />
        <Route path="/ngo" element={wrap(<NGODashboard />, ["ngo"])} />
        <Route path="/citizen" element={wrap(<CitizenDashboard />, ["citizen"])} />
        <Route path="/map" element={wrap(<LiveMap />, ["admin", "ngo", "citizen"])} />
        <Route path="/prediction" element={wrap(<AIPrediction />, ["admin"])} />
        <Route path="/reports" element={wrap(<Reports />, ["admin", "ngo"])} />
        <Route path="/shelters" element={wrap(<ShelterManagement />, ["admin", "ngo", "citizen"])} />
        <Route path="/volunteers" element={wrap(<VolunteerManagement />, ["admin", "ngo"])} />
        <Route path="/resources" element={wrap(<ResourceTracker />, ["admin", "ngo"])} />
        <Route path="/heatmap" element={wrap(<DisasterHeatmap />, ["admin", "citizen"])} />
        <Route path="/coordination" element={wrap(<NGOCoordination />, ["admin", "ngo"])} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {user && <SOSButton />}
      {user && <AIChat />}
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <LanguageProvider>
          <AppRoutes />
        </LanguageProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
