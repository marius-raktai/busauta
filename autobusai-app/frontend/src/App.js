import React from "react";
import { BrowserRouter, Routes, Route, Navigate, Outlet } from "react-router-dom";
import "./App.css";
import { AuthProvider, useAuth } from "./context/AuthContext";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import AdminOverview from "./pages/AdminOverview";
import BusesPage from "./pages/BusesPage";
import RoutesPage from "./pages/RoutesPage";
import SchedulesPage from "./pages/SchedulesPage";
import DriversPage from "./pages/DriversPage";
import OrdersPage from "./pages/OrdersPage";
import DailyLogPage from "./pages/DailyLogPage";
import AirportOrdersPage from "./pages/AirportOrdersPage";
import DriverDashboard from "./pages/DriverDashboard";
import DispatcherDashboard from "./pages/DispatcherDashboard";
import Sidebar from "./components/Sidebar";

function ProtectedLayout({ allowedRoles }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center text-zinc-500">Kraunama...</div>;
  if (!user) return <Navigate to="/" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const target = user.role === "driver" ? "/vairuotojas" : user.role === "dispatcher" ? "/dispeceris" : "/admin";
    return <Navigate to={target} replace />;
  }
  // Driver has its own layout
  if (user.role === "driver") return <Outlet />;
  return (
    <div className="flex bg-white">
      <Sidebar role={user.role} />
      <main className="flex-1 min-w-0">
        <Outlet />
      </main>
    </div>
  );
}

function HomeRedirect() {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center text-zinc-500">Kraunama...</div>;
  if (!user) return <LoginPage />;
  if (user.role === "driver") return <Navigate to="/vairuotojas" replace />;
  if (user.role === "dispatcher") return <Navigate to="/dispeceris" replace />;
  return <Navigate to="/admin" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomeRedirect />} />
          <Route path="/registracija" element={<RegisterPage />} />

          {/* Admin */}
          <Route element={<ProtectedLayout allowedRoles={["admin"]} />}>
            <Route path="/admin" element={<AdminOverview />} />
            <Route path="/admin/zurnalas" element={<DailyLogPage />} />
            <Route path="/admin/uzsakymai" element={<OrdersPage />} />
            <Route path="/admin/oro-uostai" element={<AirportOrdersPage />} />
            <Route path="/admin/vairuotojai" element={<DriversPage />} />
            <Route path="/admin/autobusai" element={<BusesPage />} />
            <Route path="/admin/marsrutai" element={<RoutesPage />} />
            <Route path="/admin/grafikai" element={<SchedulesPage />} />
          </Route>

          {/* Dispatcher */}
          <Route element={<ProtectedLayout allowedRoles={["dispatcher"]} />}>
            <Route path="/dispeceris" element={<DispatcherDashboard />} />
            <Route path="/dispeceris/zurnalas" element={<DailyLogPage />} />
            <Route path="/dispeceris/uzsakymai" element={<OrdersPage />} />
            <Route path="/dispeceris/oro-uostai" element={<AirportOrdersPage />} />
            <Route path="/dispeceris/grafikai" element={<SchedulesPage />} />
            <Route path="/dispeceris/marsrutai" element={<RoutesPage canDelete={false} />} />
            <Route path="/dispeceris/autobusai" element={<BusesPage canDelete={false} />} />
          </Route>

          {/* Driver */}
          <Route element={<ProtectedLayout allowedRoles={["driver"]} />}>
            <Route path="/vairuotojas" element={<DriverDashboard />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
